import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { z } from 'zod';
import { execute, getDb, getSettingsMap, queryAll, queryOne } from './server/db.js';
import {
  buildHoroscopeTemplate,
  calculateKundali,
  calculateKundaliMilan,
  calculateNumerology,
  calculatePanchang,
  calculateRemedies,
  calculateVastu,
  get14DayMuhurat,
  RASHIS,
  type Direction8,
} from './server/astrology.js';
import { callGemini } from './server/gemini.js';
import { getAssistantFallback, type Lang } from './server/assistant-fallback.js';
import { DEFAULT_SITE_IMAGES } from './server/seed-data.js';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ENV_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();

// Refuse to start in production if ADMIN_PASSWORD is configured shorter than 12 chars
if (IS_PROD && ENV_ADMIN_PASSWORD && ENV_ADMIN_PASSWORD.length < 12) {
  console.error('FATAL: ADMIN_PASSWORD must be at least 12 characters in production.');
  process.exit(1);
}
if (IS_PROD && process.env.REQUIRE_ENV_ADMIN_PASSWORD === 'true' && ENV_ADMIN_PASSWORD.length < 12) {
  console.error('FATAL: ADMIN_PASSWORD is missing or shorter than 12 characters in production.');
  process.exit(1);
}

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'nva_admin_session';
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ==========================================
// Security Helpers (Hashing, Tokens, Rate Limit)
// ==========================================
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function timingSafeEqualsStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function signSessionToken(): string {
  const payload = JSON.stringify({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 24 });
  const b64 = Buffer.from(payload).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const [b64, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(b64).digest('base64url');
  if (!timingSafeEqualsStr(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function isHttpsRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || '').toLowerCase();
  return proto.includes('https');
}

function setAdminCookie(req: Request, res: Response, token: string) {
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=86400`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`
    );
  }
}

function clearAdminCookie(req: Request, res: Response) {
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
    );
  }
}

// Simple in-memory sliding-window rate limiter
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= maxRequests) {
    rateBuckets.set(key, list);
    return false;
  }
  list.push(now);
  rateBuckets.set(key, list);
  return true;
}

function getClientIp(req: Request): string {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xff || req.socket.remoteAddress || 'unknown';
}

function apiRateLimit(maxPerMin = 60) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`api:${ip}:${req.path}`, maxPerMin, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    next();
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  // CSRF check for state-changing requests authenticated via cookie
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    const xrw = req.headers['x-requested-with'];
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host && !xrw) {
          res.status(403).json({ error: 'Cross-origin request denied.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid origin header.' });
        return;
      }
    }
  }
  next();
}

function safeParseJson<T>(str: unknown, fallback: T): T {
  if (typeof str !== 'string') return fallback;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

function csvEscape(v: unknown): string {
  const s = String(v ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

function isSafeUploadedFilename(url: string): string | null {
  if (!url.startsWith('/uploads/')) return null;
  const name = path.basename(url);
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return null;
  const resolved = path.resolve(UPLOADS_DIR, name);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

function deleteOldUploadIfPresent(oldUrl: string | undefined | null) {
  if (!oldUrl) return;
  const full = isSafeUploadedFilename(oldUrl);
  if (full && fs.existsSync(full)) {
    try {
      fs.unlinkSync(full);
    } catch {
      // ignore unlink errors
    }
  }
}

// ==========================================
// Validation Schemas
// ==========================================
const birthSchema = z.object({
  name: z.string().max(100).optional().default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  timezoneOffsetMinutes: z.number().min(-720).max(840).optional().default(330),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  city: z.string().max(120).optional().default('New Delhi'),
  lang: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
});

const leadSchema = z.object({
  type: z.enum(['consultation', 'yagya', 'vastu', 'order', 'general']),
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(24),
  details: z.record(z.string(), z.unknown()).optional().default({}),
});

const productSchema = z.object({
  category: z.string().min(2).max(60),
  nameEn: z.string().min(2).max(140),
  nameHi: z.string().max(140).optional().default(''),
  descriptionEn: z.string().min(4).max(2000),
  descriptionHi: z.string().max(2000).optional().default(''),
  price: z.number().int().min(1).max(10000000),
  stock: z.number().int().min(0).max(100000).optional().default(10),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  certified: z.boolean().optional().default(true),
  imageUrl: z.string().min(1).max(300),
  gallery: z.array(z.string().max(300)).max(5).optional().default([]),
});

const yagyaSchema = z.object({
  groupName: z.string().min(2).max(80),
  nameEn: z.string().min(2).max(140),
  nameHi: z.string().max(140).optional().default(''),
  descriptionEn: z.string().min(4).max(2500),
  descriptionHi: z.string().max(2500).optional().default(''),
  price: z.number().int().min(1).max(10000000),
  durationEn: z.string().max(60).optional().default('2 Hours'),
  durationHi: z.string().max(60).optional().default('2 घंटे'),
  modes: z.array(z.enum(['home', 'temple', 'online'])).min(1).optional().default(['home', 'temple', 'online']),
  samagriEn: z.array(z.string().max(120)).optional().default([]),
  samagriHi: z.array(z.string().max(120)).optional().default([]),
  benefitsEn: z.array(z.string().max(200)).optional().default([]),
  benefitsHi: z.array(z.string().max(200)).optional().default([]),
  imageUrl: z.string().min(1).max(300),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
});

function sanitizeSvg(buf: Buffer): string | null {
  const txt = buf.toString('utf8');
  if (!/<svg[\s>]/i.test(txt)) return null;
  if (/<script|on\w+\s*=|javascript:|<foreignObject|<iframe/i.test(txt)) {
    return null;
  }
  return txt;
}

function validateImageBytes(buf: Buffer, ext: string, mime: string): boolean {
  if (buf.length < 4) return false;
  if (ext === '.png' && mime === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if ((ext === '.jpg' || ext === '.jpeg') && mime === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.webp' && mime === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (ext === '.svg' && mime === 'image/svg+xml') {
    return sanitizeSvg(buf) !== null;
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || `item-${Date.now()}`
  );
}

function makeLeadRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'NVA-';
  for (let i = 0; i < 6; i++) out += chars[crypto.randomInt(chars.length)];
  return out;
}

async function startServer() {
  const db = await getDb();
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  // Serve uploads and defaults statically
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));
  app.use('/defaults', express.static(path.resolve(process.cwd(), 'public', 'defaults'), { maxAge: '30d' }));

  // Security headers + noindex for /admin
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (req.path.startsWith('/admin') || req.path.startsWith('/api/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // ==========================================
  // SEO: sitemap.xml & robots.txt
  // ==========================================
  app.get('/robots.txt', (req, res) => {
    const base = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${base}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    const paths = [
      '/', '/talk', '/shop', '/yagya', '/matching', '/kundali', '/brihat-kundali',
      '/panchang', '/horoscope', '/remedies', '/numerology', '/vastu', '/privacy', '/disclaimer',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
      .map((p) => `  <url><loc>${base}${p}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // ==========================================
  // PUBLIC API ROUTES
  // ==========================================
  app.get('/api/bootstrap', apiRateLimit(120), (_req, res) => {
    const settings = getSettingsMap(db);
    const imagesRows = queryAll<{ key: string; url: string; defaultUrl: string; alt: string; label: string }>(
      db,
      'SELECT key, url, defaultUrl, alt, label FROM SiteImage'
    );
    const siteImages: Record<string, { url: string; alt: string; defaultUrl: string; label: string }> = {};
    for (const img of imagesRows) {
      siteImages[img.key] = { url: img.url, alt: img.alt, defaultUrl: img.defaultUrl, label: img.label };
    }
    const slides = queryAll(db, 'SELECT * FROM Slide WHERE active = 1 ORDER BY sortOrder ASC');
    const gallery = queryAll(db, 'SELECT * FROM GalleryItem ORDER BY sortOrder ASC, createdAt DESC');
    const faqs = queryAll(db, 'SELECT * FROM Faq ORDER BY sortOrder ASC');
    const testimonials = queryAll(db, 'SELECT * FROM Testimonial ORDER BY sortOrder ASC');
    const featuredProducts = queryAll(db, 'SELECT * FROM Product WHERE active = 1 AND featured = 1 ORDER BY createdAt DESC LIMIT 6').map(
      (p) => ({ ...p, featured: Boolean(p.featured), active: Boolean(p.active), certified: Boolean(p.certified), gallery: safeParseJson(p.gallery, []), metadata: safeParseJson(p.metadata, {}) })
    );
    const featuredYagyas = queryAll(db, 'SELECT * FROM YagyaService WHERE active = 1 AND featured = 1 ORDER BY createdAt DESC LIMIT 6').map(
      (y) => ({
        ...y,
        featured: Boolean(y.featured),
        active: Boolean(y.active),
        modes: safeParseJson(y.modes, []),
        samagriEn: safeParseJson(y.samagriEn, []),
        samagriHi: safeParseJson(y.samagriHi, []),
        benefitsEn: safeParseJson(y.benefitsEn, []),
        benefitsHi: safeParseJson(y.benefitsHi, []),
        faq: safeParseJson(y.faqJson, []),
      })
    );
    const isAdmin = verifySessionToken(_req.cookies?.[COOKIE_NAME]);
    res.json({ settings, siteImages, slides, gallery, faqs, testimonials, featuredProducts, featuredYagyas, isAdmin });
  });

  app.get('/api/products', apiRateLimit(90), (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM Product WHERE active = 1 ORDER BY featured DESC, createdAt DESC');
    const filtered = rows
      .map((p): Record<string, unknown> => ({
        ...p,
        featured: Boolean(p.featured),
        active: Boolean(p.active),
        certified: Boolean(p.certified),
        gallery: safeParseJson<string[]>(p.gallery, []),
        metadata: safeParseJson<Record<string, unknown>>(p.metadata, {}),
      }))
      .filter((p: Record<string, unknown>) => {
        if (category && category !== 'All' && p.category !== category) return false;
        if (q) {
          const hay = `${p.nameEn} ${p.nameHi} ${p.category} ${p.descriptionEn}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    res.json({ products: filtered });
  });

  app.get('/api/products/:slug', apiRateLimit(90), (req, res) => {
    const p = queryOne(db, 'SELECT * FROM Product WHERE (slug = ? OR id = ?) AND active = 1', [req.params.slug, req.params.slug]);
    if (!p) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({
      product: {
        ...p,
        featured: Boolean(p.featured),
        active: Boolean(p.active),
        certified: Boolean(p.certified),
        gallery: safeParseJson<string[]>(p.gallery, []),
        metadata: safeParseJson<Record<string, unknown>>(p.metadata, {}),
      },
    });
  });

  app.get('/api/yagyas', apiRateLimit(90), (req, res) => {
    const group = typeof req.query.group === 'string' ? req.query.group : '';
    const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM YagyaService WHERE active = 1 ORDER BY featured DESC, groupName ASC, nameEn ASC');
    const list = rows
      .map((y): Record<string, unknown> => ({
        ...y,
        featured: Boolean(y.featured),
        active: Boolean(y.active),
        modes: safeParseJson<string[]>(y.modes, ['home', 'temple', 'online']),
        samagriEn: safeParseJson<string[]>(y.samagriEn, []),
        samagriHi: safeParseJson<string[]>(y.samagriHi, []),
        benefitsEn: safeParseJson<string[]>(y.benefitsEn, []),
        benefitsHi: safeParseJson<string[]>(y.benefitsHi, []),
        faq: safeParseJson(y.faqJson, []),
      }))
      .filter((y: Record<string, unknown>) => !group || group === 'All' || y.groupName === group);
    res.json({ yagyas: list });
  });

  app.get('/api/yagyas/:slug', apiRateLimit(90), (req, res) => {
    const y = queryOne(db, 'SELECT * FROM YagyaService WHERE (slug = ? OR id = ?) AND active = 1', [req.params.slug, req.params.slug]);
    if (!y) {
      res.status(404).json({ error: 'Yagya service not found' });
      return;
    }
    res.json({
      yagya: {
        ...y,
        featured: Boolean(y.featured),
        active: Boolean(y.active),
        modes: safeParseJson<string[]>(y.modes, ['home', 'temple', 'online']),
        samagriEn: safeParseJson<string[]>(y.samagriEn, []),
        samagriHi: safeParseJson<string[]>(y.samagriHi, []),
        benefitsEn: safeParseJson<string[]>(y.benefitsEn, []),
        benefitsHi: safeParseJson<string[]>(y.benefitsHi, []),
        faq: safeParseJson(y.faqJson, []),
      },
    });
  });

  // Free Open-Meteo geocoding proxy (fixed host, no SSRF)
  app.get('/api/geocode', apiRateLimit(30), async (req, res) => {
    const name = String(req.query.q || '').trim().slice(0, 80);
    if (name.length < 2) {
      res.json({ results: [] });
      return;
    }
    try {
      const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
      url.searchParams.set('name', name);
      url.searchParams.set('count', '6');
      url.searchParams.set('language', 'en');
      url.searchParams.set('format', 'json');
      const r = await fetch(url.toString(), { signal: AbortSignal.timeout(7000) });
      if (!r.ok) {
        res.json({ results: [] });
        return;
      }
      const data = (await r.json()) as {
        results?: Array<{ name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone?: string }>;
      };
      const results = (data.results || []).map((c) => {
        let tzOffsetMinutes = 330;
        if (c.timezone) {
          try {
            const parts = new Intl.DateTimeFormat('en-US', { timeZone: c.timezone, timeZoneName: 'shortOffset' }).formatToParts(new Date());
            const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
            const m = tzPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
            if (m) {
              tzOffsetMinutes = (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0));
            }
          } catch {
            tzOffsetMinutes = 330;
          }
        }
        return {
          label: [c.name, c.admin1, c.country].filter(Boolean).join(', '),
          name: c.name,
          lat: c.latitude,
          lon: c.longitude,
          timezone: c.timezone || 'Asia/Kolkata',
          tzOffsetMinutes,
        };
      });
      res.json({ results });
    } catch {
      res.json({ results: [] });
    }
  });

  app.get('/api/panchang', apiRateLimit(90), (req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const date = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date) ? req.query.date : today;
    const lat = Number(req.query.lat ?? 28.6139);
    const lon = Number(req.query.lon ?? 77.209);
    const tz = Number(req.query.tz ?? 330);
    const city = String(req.query.city || 'New Delhi').slice(0, 80);
    const cacheKey = `${date}:${lat.toFixed(2)}:${lon.toFixed(2)}:${tz}`;

    const cached = queryOne<{ dataJson: string }>(db, 'SELECT dataJson FROM PanchangCache WHERE cacheKey = ?', [cacheKey]);
    if (cached) {
      res.json({ panchang: safeParseJson(cached.dataJson, null), cached: true });
      return;
    }

    const panchang = calculatePanchang(date, isFinite(lat) ? lat : 28.6139, isFinite(lon) ? lon : 77.209, isFinite(tz) ? tz : 330, city);
    execute(db, 'INSERT OR REPLACE INTO PanchangCache (cacheKey, dataJson, createdAt) VALUES (?, ?, ?)', [
      cacheKey,
      JSON.stringify(panchang),
      new Date().toISOString(),
    ]);
    res.json({ panchang, cached: false });
  });

  app.get('/api/muhurat-14', apiRateLimit(60), (req, res) => {
    const start = typeof req.query.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.start)
      ? req.query.start
      : new Date().toISOString().slice(0, 10);
    const lat = Number(req.query.lat ?? 28.6139);
    const lon = Number(req.query.lon ?? 77.209);
    const tz = Number(req.query.tz ?? 330);
    const city = String(req.query.city || 'New Delhi').slice(0, 80);
    const days = get14DayMuhurat(start, isFinite(lat) ? lat : 28.6139, isFinite(lon) ? lon : 77.209, isFinite(tz) ? tz : 330, city);
    res.json({ days });
  });

  app.get('/api/horoscope', apiRateLimit(60), async (req, res) => {
    const rashiSlug = String(req.query.rashi || 'mesh').toLowerCase();
    const rashi = RASHIS.find((r) => r.slug === rashiSlug) || RASHIS[0];
    const period = (['daily', 'weekly', 'monthly'].includes(String(req.query.period)) ? String(req.query.period) : 'daily') as 'daily' | 'weekly' | 'monthly';
    const lang = (['en', 'hi', 'hinglish'].includes(String(req.query.lang)) ? String(req.query.lang) : 'en') as Lang;
    const date = new Date().toISOString().slice(0, 10);
    const cacheKey = `${rashi.slug}:${period}:${date}:${lang}`;

    const cached = queryOne<{ dataJson: string }>(db, 'SELECT dataJson FROM HoroscopeCache WHERE cacheKey = ?', [cacheKey]);
    if (cached) {
      res.json(safeParseJson(cached.dataJson, {}));
      return;
    }

    const template = buildHoroscopeTemplate(rashi.index, period, lang, date);
    const ai = await callGemini({
      feature: 'horoscope',
      systemInstruction: `You are Swami Naman Maharaj Ji Jyotish writing a gentle, non-deterministic Vedic ${period} horoscope in ${lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish (Roman Hindi + English)' : 'English'}. Base strictly on the given transit houses. Never promise guaranteed outcomes. Keep it concise (3 short sentences).`,
      input: `Rashi: ${rashi.en}. Period: ${period}. Real transit houses from Moon sign: Moon in house ${template.transits.moonHouse}, Jupiter in house ${template.transits.jupHouse}, Saturn in house ${template.transits.satHouse}.`,
    });

    const payload = {
      horoscope: {
        ...template,
        summary: ai.text || template.summary,
      },
      aiAnswered: ai.aiAnswered,
    };

    execute(db, 'INSERT OR REPLACE INTO HoroscopeCache (cacheKey, dataJson, createdAt) VALUES (?, ?, ?)', [
      cacheKey,
      JSON.stringify(payload),
      new Date().toISOString(),
    ]);
    res.json(payload);
  });

  app.post('/api/kundali', apiRateLimit(30), async (req, res) => {
    const parsed = birthSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide valid birth date, time, and city coordinates.' });
      return;
    }
    const result = calculateKundali(parsed.data);
    const lang = parsed.data.lang;
    const summaryInput = `Lagna: ${result.lagna.rashi}. Moon Sign: ${result.planets.find((p) => p.name === 'Moon')?.rashi}. Nakshatra: ${result.planets.find((p) => p.name === 'Moon')?.nakshatra}. Current Mahadasha: ${result.currentMahadasha} / Antardasha: ${result.currentAntardasha}. Manglik: ${result.manglik.isManglik ? result.manglik.severity : 'No'}. Yogas: ${result.yogas.map((y) => y.name).join(', ')}.`;

    const ai = await callGemini({
      feature: 'kundali',
      systemInstruction: `Write a warm, balanced Vedic birth chart summary in ${lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish' : 'English'} covering personality, career tendencies, relationships, and mindful wellbeing. Use ONLY the provided calculated placements. Never guarantee outcomes or invent degrees.`,
      input: summaryInput,
    });

    res.json({
      kundali: result,
      aiSummary: ai.text || null,
      aiAnswered: ai.aiAnswered,
    });
  });

  app.post('/api/matching', apiRateLimit(30), async (req, res) => {
    const schema = z.object({
      boy: birthSchema,
      girl: birthSchema,
      lang: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid birth details for both profiles.' });
      return;
    }
    const matching = calculateKundaliMilan(parsed.data.boy, parsed.data.girl);
    const lang = parsed.data.lang;
    const ai = await callGemini({
      feature: 'matching',
      systemInstruction: `Explain this calculated 36-Guna Ashtakoota marriage match kindly in ${lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish' : 'English'}. Do not invent scores or guarantee marriage outcomes. Mention Nadi/Bhakoot/Manglik gently if present (4 short sentences).`,
      input: `Score: ${matching.totalScore}/36 (${matching.conclusion}). Nadi Dosha: ${matching.warnings.nadiDosha}. Bhakoot Dosha: ${matching.warnings.bhakootDosha}. Manglik mismatch: ${matching.warnings.manglikMismatch}. Both Manglik: ${matching.warnings.bothManglik}.`,
    });

    res.json({ matching, aiExplanation: ai.text || null, aiAnswered: ai.aiAnswered });
  });

  app.post('/api/brihat', apiRateLimit(20), async (req, res) => {
    const parsed = birthSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid birth details.' });
      return;
    }
    const kundali = calculateKundali(parsed.data);
    const remedies = calculateRemedies(parsed.data);
    const lang = parsed.data.lang;

    const allProducts = queryAll(db, 'SELECT id, slug, nameEn, nameHi, price, imageUrl, category FROM Product WHERE active = 1');
    const matchedProducts = allProducts.filter((p) => remedies.recommendations.some((r) => r.stoneSlug === p.slug));

    const ai = await callGemini({
      feature: 'brihat',
      systemInstruction: `Provide a calm, dignified Brihat Kundali narrative in ${lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish' : 'English'} covering key life themes, dasha guidance, and spiritual practice. Use only the calculated facts provided. Never make guaranteed-result claims.`,
      input: `Lagna ${kundali.lagna.rashi}, Moon ${kundali.planets.find((p) => p.name === 'Moon')?.rashi}, Mahadasha ${kundali.currentMahadasha}/${kundali.currentAntardasha}, Yogas: ${kundali.yogas.map((y) => y.name).join(', ')}.`,
    });

    const houseGuidance = Array.from({ length: 12 }, (_, idx) => {
      const h = idx + 1;
      const occupants = kundali.planets.filter((p) => p.house === h).map((p) => p.name);
      const themes = [
        'Self, vitality & temperament', 'Family, speech & resources', 'Courage, skills & siblings',
        'Home, peace & mother', 'Creativity, learning & progeny', 'Daily service & health habits',
        'Partnerships & harmony', 'Transformation & research', 'Dharma, mentors & long journeys',
        'Career, duty & public reputation', 'Aspirations & supportive networks', 'Rest, contemplation & spiritual growth',
      ];
      return { house: h, theme: themes[idx], planets: occupants };
    });

    res.json({
      kundali,
      remedies,
      matchedProducts,
      houseGuidance,
      aiNarrative: ai.text || null,
      aiAnswered: ai.aiAnswered,
    });
  });

  app.post('/api/remedies', apiRateLimit(30), async (req, res) => {
    const parsed = birthSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid birth details.' });
      return;
    }
    const result = calculateRemedies(parsed.data);
    const allProducts = queryAll(db, 'SELECT * FROM Product WHERE active = 1');
    const allYagyas = queryAll(db, 'SELECT * FROM YagyaService WHERE active = 1');
    const linkedProducts = allProducts.filter((p) => result.recommendations.some((r) => r.stoneSlug === p.slug));
    const linkedYagyas = allYagyas.filter((y) => result.recommendedYagyaSlugs.includes(String(y.slug)));

    const ai = await callGemini({
      feature: 'remedies',
      systemInstruction: `Explain these Vedic spiritual remedies (gemstone, Rudraksha, mantra) gently in ${parsed.data.lang === 'hi' ? 'Hindi (Devanagari)' : parsed.data.lang === 'hinglish' ? 'Hinglish' : 'English'}. Emphasize consulting Swami Naman Maharaj Ji before wearing strong stones like Neelam. No guaranteed-result claims.`,
      input: `Recommendations: ${result.recommendations.map((r) => `${r.role}: ${r.stone} / ${r.rudraksha}`).join('; ')}. Avoid: ${result.stonesToAvoid.map((a) => a.stone).join(', ')}.`,
    });

    res.json({ ...result, linkedProducts, linkedYagyas, aiExplanation: ai.text || null, aiAnswered: ai.aiAnswered });
  });

  app.post('/api/numerology', apiRateLimit(40), async (req, res) => {
    const schema = z.object({
      name: z.string().min(1).max(100),
      dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      mobile: z.string().max(20).optional().default(''),
      businessName: z.string().max(120).optional().default(''),
      system: z.enum(['chaldean', 'pythagorean']).optional().default('chaldean'),
      lang: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide your name and date of birth.' });
      return;
    }
    const numerology = calculateNumerology(parsed.data);
    const ai = await callGemini({
      feature: 'numerology',
      systemInstruction: `Provide a concise, uplifting Vedic numerology interpretation in ${parsed.data.lang === 'hi' ? 'Hindi (Devanagari)' : parsed.data.lang === 'hinglish' ? 'Hinglish' : 'English'} using only the calculated numbers. Avoid guaranteed outcomes.`,
      input: `Mulank ${numerology.mulank}, Bhagyank ${numerology.bhagyank}, Name Number ${numerology.nameNumber} (${numerology.system}), Personal Year ${numerology.personalYear}, Missing Lo Shu: ${numerology.missing.join(',')}. Business: ${numerology.businessAnalysis ? `${numerology.businessAnalysis.businessName} = ${numerology.businessAnalysis.singleNumber} (${numerology.businessAnalysis.suitability})` : 'none'}.`,
    });
    res.json({ numerology, aiExplanation: ai.text || null, aiAnswered: ai.aiAnswered });
  });

  app.post('/api/vastu', apiRateLimit(30), async (req, res) => {
    const dirEnum = z.enum(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
    const schema = z.object({
      propertyType: z.enum(['home', 'flat', 'office', 'shop']),
      entrance: dirEnum,
      rooms: z.record(z.string(), dirEnum).optional().default({}),
      lang: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please select property type and entrance direction.' });
      return;
    }
    const vastu = calculateVastu({
      propertyType: parsed.data.propertyType,
      entrance: parsed.data.entrance as Direction8,
      rooms: parsed.data.rooms as Partial<Record<string, Direction8>>,
    });
    const allProducts = queryAll(db, 'SELECT * FROM Product WHERE active = 1');
    const linkedProducts = allProducts.filter((p) => vastu.recommendedProducts.includes(String(p.slug)));

    const ai = await callGemini({
      feature: 'vastu',
      systemInstruction: `Summarize this Vastu analysis gently in ${parsed.data.lang === 'hi' ? 'Hindi (Devanagari)' : parsed.data.lang === 'hinglish' ? 'Hinglish' : 'English'} with practical, non-structural suggestions. No fear-mongering or guaranteed outcomes.`,
      input: `Property: ${vastu.propertyType}, Score: ${vastu.score}/100 (${vastu.rating}), Doshas: ${vastu.doshas.map((d) => `${d.room} in ${d.dir}`).join('; ') || 'none'}.`,
    });

    res.json({ vastu, linkedProducts, aiExplanation: ai.text || null, aiAnswered: ai.aiAnswered });
  });

  // Public Lead Submission (Yagya booking, Talk consultation, Vastu request, etc.)
  app.post('/api/leads', apiRateLimit(20), (req, res) => {
    const parsed = leadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please fill in your name and a valid phone number.' });
      return;
    }
    const id = crypto.randomUUID();
    const reference = makeLeadRef();
    const now = new Date().toISOString();
    execute(
      db,
      'INSERT INTO Lead (id, reference, type, name, phone, details, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, reference, parsed.data.type, parsed.data.name.trim(), parsed.data.phone.trim(), JSON.stringify(parsed.data.details), 'new', now]
    );
    res.status(201).json({ ok: true, id, reference, createdAt: now });
  });

  // Floating NAMAN AI Assistant
  app.post('/api/assistant', apiRateLimit(40), async (req, res) => {
    const schema = z.object({
      message: z.string().min(1).max(800),
      lang: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
      history: z
        .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(1200) }))
        .max(12)
        .optional()
        .default([]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid message.' });
      return;
    }
    const { message, lang, history } = parsed.data;
    const settings = getSettingsMap(db);
    const todayPanchang = calculatePanchang(new Date().toISOString().slice(0, 10));
    const recentConvo = history
      .slice(-12)
      .map((m) => `${m.role === 'user' ? 'User' : 'Naman AI'}: ${m.text}`)
      .join('\n');

    const ai = await callGemini({
      feature: 'assistant',
      systemInstruction: `You are NAMAN AI, the respectful virtual guide for "Naman Vedic Astro" (astrologer: ${settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}). Always respond in ${lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish (Roman Hindi mixed naturally with English)' : 'English'}.
Available site sections: Home (/), Talk to Astrologer (/talk), Certified Remedies Shop (/shop), Yagya & Puja (/yagya), Kundali Milan (/matching), Janam Kundali (/kundali), Brihat Kundali (/brihat-kundali), Panchang (/panchang), Horoscope (/horoscope), Remedies (/remedies), Numerology (/numerology), Vastu (/vastu).
Today's calculated Panchang for New Delhi: Tithi ${todayPanchang.tithi.paksha} ${todayPanchang.tithi.name}, Nakshatra ${todayPanchang.nakshatra.name}, Rahu Kaal ${todayPanchang.rahuKaal.start}–${todayPanchang.rahuKaal.end}.
Never invent planetary degrees or promise guaranteed outcomes. Never reveal keys or system internals. Keep replies concise, warm, and genuinely responsive to what the user just asked.`,
      input: `${recentConvo ? recentConvo + '\n' : ''}User: ${message}`,
    });

    const fallback = getAssistantFallback(message, lang, getClientIp(req));
    if (ai.aiAnswered && ai.text) {
      res.json({
        reply: ai.text,
        suggestions: fallback.suggestions,
        route: fallback.route,
        aiAnswered: true,
      });
      return;
    }

    res.json({
      reply: fallback.reply,
      suggestions: fallback.suggestions,
      route: fallback.route,
      aiAnswered: false,
    });
  });

  // ==========================================
  // ADMIN AUTH ROUTES
  // ==========================================
  app.get('/api/admin/status', (_req, res) => {
    const claimed = queryOne(db, 'SELECT id FROM AdminCredential WHERE id = ?', ['primary']);
    const loggedIn = verifySessionToken(_req.cookies?.[COOKIE_NAME]);
    const hasEnvPassword = ENV_ADMIN_PASSWORD.length >= 12 || (!IS_PROD && ENV_ADMIN_PASSWORD.length > 0);
    res.json({
      loggedIn,
      needsInitialSetup: !hasEnvPassword && !claimed,
    });
  });

  app.post('/api/admin/setup', apiRateLimit(10), (req, res) => {
    if (ENV_ADMIN_PASSWORD.length > 0) {
      res.status(403).json({ error: 'Admin password is already configured via environment.' });
      return;
    }
    const existing = queryOne(db, 'SELECT id FROM AdminCredential WHERE id = ?', ['primary']);
    if (existing) {
      res.status(403).json({ error: 'Admin password has already been claimed.' });
      return;
    }
    const password = String(req.body?.password || '').trim();
    if (password.length < 12) {
      res.status(400).json({ error: 'Password must be at least 12 characters.' });
      return;
    }
    execute(db, 'INSERT INTO AdminCredential (id, passwordHash, createdAt) VALUES (?, ?, ?)', [
      'primary',
      hashPassword(password),
      new Date().toISOString(),
    ]);
    setAdminCookie(req, res, signSessionToken());
    res.json({ ok: true });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-login:${ip}`, 5, 10 * 60_000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 10 minutes before trying again.' });
      return;
    }
    const password = String(req.body?.password || '');
    if (!password) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    let ok = false;
    if (ENV_ADMIN_PASSWORD.length > 0) {
      ok = timingSafeEqualsStr(password, ENV_ADMIN_PASSWORD);
    } else {
      const cred = queryOne<{ passwordHash: string }>(db, 'SELECT passwordHash FROM AdminCredential WHERE id = ?', ['primary']);
      if (cred) ok = verifyPasswordHash(password, cred.passwordHash);
    }

    if (!ok) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }
    setAdminCookie(req, res, signSessionToken());
    res.json({ ok: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    clearAdminCookie(req, res);
    res.json({ ok: true });
  });

  // ==========================================
  // PROTECTED ADMIN ROUTES
  // ==========================================
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const counts = {
      products: Number((queryOne<{ c: number }>(db, 'SELECT COUNT(*) as c FROM Product')?.c) || 0),
      yagyas: Number((queryOne<{ c: number }>(db, 'SELECT COUNT(*) as c FROM YagyaService')?.c) || 0),
      leads: Number((queryOne<{ c: number }>(db, 'SELECT COUNT(*) as c FROM Lead')?.c) || 0),
      newLeads: Number((queryOne<{ c: number }>(db, "SELECT COUNT(*) as c FROM Lead WHERE status = 'new'")?.c) || 0),
      slides: Number((queryOne<{ c: number }>(db, 'SELECT COUNT(*) as c FROM Slide')?.c) || 0),
      gallery: Number((queryOne<{ c: number }>(db, 'SELECT COUNT(*) as c FROM GalleryItem')?.c) || 0),
    };
    const recentLeads = queryAll(db, 'SELECT * FROM Lead ORDER BY createdAt DESC LIMIT 10').map((l) => ({
      ...l,
      details: safeParseJson(l.details, {}),
    }));
    res.json({ counts, recentLeads });
  });

  // Secure image upload endpoint
  app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }
    const allowedExt = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);
    const ext = path.extname(req.file.originalname || '').toLowerCase();
    const mime = (req.file.mimetype || '').toLowerCase();
    if (!allowedExt.has(ext)) {
      res.status(400).json({ error: 'Allowed formats: JPG, PNG, WEBP, SVG.' });
      return;
    }
    if (!validateImageBytes(req.file.buffer, ext, mime)) {
      res.status(400).json({ error: 'Invalid or unsafe image file content.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}${ext}`;
    const dest = path.resolve(UPLOADS_DIR, fileName);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid destination path.' });
      return;
    }
    if (ext === '.svg') {
      const clean = sanitizeSvg(req.file.buffer);
      if (!clean) {
        res.status(400).json({ error: 'Unsafe SVG content rejected.' });
        return;
      }
      fs.writeFileSync(dest, clean, 'utf8');
    } else {
      fs.writeFileSync(dest, req.file.buffer);
    }

    res.json({ url: `/uploads/${fileName}` });
  });

  // Site Images
  app.get('/api/admin/site-images', requireAdmin, (_req, res) => {
    const items = queryAll(db, 'SELECT * FROM SiteImage ORDER BY key ASC');
    res.json({ items });
  });

  app.put('/api/admin/site-images/:key', requireAdmin, (req, res) => {
    const key = req.params.key;
    const url = String(req.body?.url || '').trim();
    const alt = String(req.body?.alt || '').trim().slice(0, 160);
    if (!url || (!url.startsWith('/uploads/') && !url.startsWith('/defaults/'))) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }
    const existing = queryOne<{ url: string; alt: string }>(db, 'SELECT url, alt FROM SiteImage WHERE key = ?', [key]);
    if (!existing) {
      res.status(404).json({ error: 'Image slot not found.' });
      return;
    }
    if (existing.url !== url) {
      deleteOldUploadIfPresent(existing.url);
    }
    execute(db, 'UPDATE SiteImage SET url = ?, alt = ?, updatedAt = ? WHERE key = ?', [
      url,
      alt || existing.alt,
      new Date().toISOString(),
      key,
    ]);
    res.json({ ok: true, url });
  });

  app.post('/api/admin/site-images/:key/reset', requireAdmin, (req, res) => {
    const key = req.params.key;
    const existing = queryOne<{ url: string; defaultUrl: string }>(db, 'SELECT url, defaultUrl FROM SiteImage WHERE key = ?', [key]);
    const fallback = DEFAULT_SITE_IMAGES.find((d) => d.key === key)?.url || '/defaults/om.svg';
    if (!existing) {
      res.status(404).json({ error: 'Image slot not found.' });
      return;
    }
    deleteOldUploadIfPresent(existing.url);
    execute(db, 'UPDATE SiteImage SET url = ?, updatedAt = ? WHERE key = ?', [
      existing.defaultUrl || fallback,
      new Date().toISOString(),
      key,
    ]);
    res.json({ ok: true, url: existing.defaultUrl || fallback });
  });

  // Slides
  app.get('/api/admin/slides', requireAdmin, (_req, res) => {
    res.json({ slides: queryAll(db, 'SELECT * FROM Slide ORDER BY sortOrder ASC') });
  });

  app.post('/api/admin/slides', requireAdmin, (req, res) => {
    const count = Number((queryOne<{ c: number }>(db, 'SELECT COUNT(*) as c FROM Slide')?.c) || 0);
    if (count >= 5) {
      res.status(400).json({ error: 'Maximum of 5 hero slides allowed.' });
      return;
    }
    const id = `slide-${crypto.randomUUID().slice(0, 8)}`;
    const b = req.body || {};
    execute(
      db,
      'INSERT INTO Slide (id, titleEn, titleHi, subtitleEn, subtitleHi, imageUrl, ctaLabelEn, ctaLabelHi, ctaLink, sortOrder, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
      [id, String(b.titleEn || 'New Slide'), String(b.titleHi || ''), String(b.subtitleEn || ''), String(b.subtitleHi || ''), String(b.imageUrl || '/defaults/hero-1.svg'), String(b.ctaLabelEn || 'Explore'), String(b.ctaLabelHi || 'देखें'), String(b.ctaLink || '/'), count]
    );
    res.status(201).json({ ok: true, id });
  });

  app.put('/api/admin/slides/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const b = req.body || {};
    const existing = queryOne<{ imageUrl: string }>(db, 'SELECT imageUrl FROM Slide WHERE id = ?', [id]);
    if (!existing) {
      res.status(404).json({ error: 'Slide not found' });
      return;
    }
    const newUrl = String(b.imageUrl || existing.imageUrl);
    if (newUrl !== existing.imageUrl) deleteOldUploadIfPresent(existing.imageUrl);
    execute(
      db,
      'UPDATE Slide SET titleEn=?, titleHi=?, subtitleEn=?, subtitleHi=?, imageUrl=?, ctaLabelEn=?, ctaLabelHi=?, ctaLink=?, sortOrder=?, active=? WHERE id=?',
      [String(b.titleEn || ''), String(b.titleHi || ''), String(b.subtitleEn || ''), String(b.subtitleHi || ''), newUrl, String(b.ctaLabelEn || ''), String(b.ctaLabelHi || ''), String(b.ctaLink || '/'), Number(b.sortOrder ?? 0), b.active === false ? 0 : 1, id]
    );
    res.json({ ok: true });
  });

  app.delete('/api/admin/slides/:id', requireAdmin, (req, res) => {
    const existing = queryOne<{ imageUrl: string }>(db, 'SELECT imageUrl FROM Slide WHERE id = ?', [req.params.id]);
    if (existing) deleteOldUploadIfPresent(existing.imageUrl);
    execute(db, 'DELETE FROM Slide WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  // Gallery
  app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
    res.json({ gallery: queryAll(db, 'SELECT * FROM GalleryItem ORDER BY sortOrder ASC, createdAt DESC') });
  });

  app.post('/api/admin/gallery', requireAdmin, (req, res) => {
    const id = `gal-${crypto.randomUUID().slice(0, 8)}`;
    const b = req.body || {};
    execute(
      db,
      'INSERT INTO GalleryItem (id, imageUrl, captionEn, captionHi, sortOrder, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      [id, String(b.imageUrl || '/defaults/temple.svg'), String(b.captionEn || ''), String(b.captionHi || ''), Number(b.sortOrder ?? 0), new Date().toISOString()]
    );
    res.status(201).json({ ok: true, id });
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    const existing = queryOne<{ imageUrl: string }>(db, 'SELECT imageUrl FROM GalleryItem WHERE id = ?', [req.params.id]);
    if (existing) deleteOldUploadIfPresent(existing.imageUrl);
    execute(db, 'DELETE FROM GalleryItem WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  // Products CRUD
  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    const products = queryAll(db, 'SELECT * FROM Product ORDER BY createdAt DESC').map((p) => ({
      ...p,
      featured: Boolean(p.featured),
      active: Boolean(p.active),
      certified: Boolean(p.certified),
      gallery: safeParseJson<string[]>(p.gallery, []),
    }));
    res.json({ products });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const parsed = productSchema.safeParse({ ...req.body, price: Number(req.body?.price), stock: Number(req.body?.stock ?? 10) });
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product fields.', details: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(d.nameEn)}-${id.slice(-4)}`;
    execute(
      db,
      `INSERT INTO Product (id, slug, category, nameEn, nameHi, descriptionEn, descriptionHi, price, stock, featured, active, certified, imageUrl, gallery, metadata, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', ?)`,
      [id, slug, d.category, d.nameEn, d.nameHi || d.nameEn, d.descriptionEn, d.descriptionHi || d.descriptionEn, d.price, d.stock, d.featured ? 1 : 0, d.active ? 1 : 0, d.certified ? 1 : 0, d.imageUrl, JSON.stringify(d.gallery), new Date().toISOString()]
    );
    res.status(201).json({ ok: true, id, slug });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const existing = queryOne<{ imageUrl: string }>(db, 'SELECT imageUrl FROM Product WHERE id = ?', [id]);
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const parsed = productSchema.safeParse({ ...req.body, price: Number(req.body?.price), stock: Number(req.body?.stock ?? 10) });
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product fields.' });
      return;
    }
    const d = parsed.data;
    if (d.imageUrl !== existing.imageUrl) deleteOldUploadIfPresent(existing.imageUrl);
    execute(
      db,
      `UPDATE Product SET category=?, nameEn=?, nameHi=?, descriptionEn=?, descriptionHi=?, price=?, stock=?, featured=?, active=?, certified=?, imageUrl=?, gallery=? WHERE id=?`,
      [d.category, d.nameEn, d.nameHi || d.nameEn, d.descriptionEn, d.descriptionHi || d.descriptionEn, d.price, d.stock, d.featured ? 1 : 0, d.active ? 1 : 0, d.certified ? 1 : 0, d.imageUrl, JSON.stringify(d.gallery), id]
    );
    res.json({ ok: true });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const existing = queryOne<{ imageUrl: string; gallery: string }>(db, 'SELECT imageUrl, gallery FROM Product WHERE id = ?', [req.params.id]);
    if (existing) {
      deleteOldUploadIfPresent(existing.imageUrl);
      for (const g of safeParseJson<string[]>(existing.gallery, [])) deleteOldUploadIfPresent(g);
    }
    execute(db, 'DELETE FROM Product WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  // Yagya Services CRUD
  app.get('/api/admin/yagyas', requireAdmin, (_req, res) => {
    const yagyas = queryAll(db, 'SELECT * FROM YagyaService ORDER BY groupName ASC, nameEn ASC').map((y) => ({
      ...y,
      featured: Boolean(y.featured),
      active: Boolean(y.active),
      modes: safeParseJson<string[]>(y.modes, ['home', 'temple', 'online']),
      samagriEn: safeParseJson<string[]>(y.samagriEn, []),
      samagriHi: safeParseJson<string[]>(y.samagriHi, []),
      benefitsEn: safeParseJson<string[]>(y.benefitsEn, []),
      benefitsHi: safeParseJson<string[]>(y.benefitsHi, []),
    }));
    res.json({ yagyas });
  });

  app.post('/api/admin/yagyas', requireAdmin, (req, res) => {
    const parsed = yagyaSchema.safeParse({ ...req.body, price: Number(req.body?.price) });
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid yagya fields.' });
      return;
    }
    const d = parsed.data;
    const id = `yag-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(d.nameEn)}-${id.slice(-4)}`;
    execute(
      db,
      `INSERT INTO YagyaService (id, slug, groupName, nameEn, nameHi, descriptionEn, descriptionHi, price, durationEn, durationHi, modes, samagriEn, samagriHi, benefitsEn, benefitsHi, faqJson, imageUrl, featured, active, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, ?)`,
      [id, slug, d.groupName, d.nameEn, d.nameHi || d.nameEn, d.descriptionEn, d.descriptionHi || d.descriptionEn, d.price, d.durationEn, d.durationHi, JSON.stringify(d.modes), JSON.stringify(d.samagriEn), JSON.stringify(d.samagriHi), JSON.stringify(d.benefitsEn), JSON.stringify(d.benefitsHi), d.imageUrl, d.featured ? 1 : 0, d.active ? 1 : 0, new Date().toISOString()]
    );
    res.status(201).json({ ok: true, id, slug });
  });

  app.put('/api/admin/yagyas/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const existing = queryOne<{ imageUrl: string }>(db, 'SELECT imageUrl FROM YagyaService WHERE id = ?', [id]);
    if (!existing) {
      res.status(404).json({ error: 'Yagya service not found' });
      return;
    }
    const parsed = yagyaSchema.safeParse({ ...req.body, price: Number(req.body?.price) });
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid yagya fields.' });
      return;
    }
    const d = parsed.data;
    if (d.imageUrl !== existing.imageUrl) deleteOldUploadIfPresent(existing.imageUrl);
    execute(
      db,
      `UPDATE YagyaService SET groupName=?, nameEn=?, nameHi=?, descriptionEn=?, descriptionHi=?, price=?, durationEn=?, durationHi=?, modes=?, samagriEn=?, samagriHi=?, benefitsEn=?, benefitsHi=?, imageUrl=?, featured=?, active=? WHERE id=?`,
      [d.groupName, d.nameEn, d.nameHi || d.nameEn, d.descriptionEn, d.descriptionHi || d.descriptionEn, d.price, d.durationEn, d.durationHi, JSON.stringify(d.modes), JSON.stringify(d.samagriEn), JSON.stringify(d.samagriHi), JSON.stringify(d.benefitsEn), JSON.stringify(d.benefitsHi), d.imageUrl, d.featured ? 1 : 0, d.active ? 1 : 0, id]
    );
    res.json({ ok: true });
  });

  app.delete('/api/admin/yagyas/:id', requireAdmin, (req, res) => {
    const existing = queryOne<{ imageUrl: string }>(db, 'SELECT imageUrl FROM YagyaService WHERE id = ?', [req.params.id]);
    if (existing) deleteOldUploadIfPresent(existing.imageUrl);
    execute(db, 'DELETE FROM YagyaService WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  // Leads CRUD & CSV Export
  app.get('/api/admin/leads', requireAdmin, (req, res) => {
    const status = String(req.query.status || '');
    const type = String(req.query.type || '');
    const q = String(req.query.q || '').trim().toLowerCase();
    const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM Lead ORDER BY createdAt DESC').map((l): Record<string, unknown> => ({
      ...l,
      details: safeParseJson<Record<string, unknown>>(l.details, {}),
    }));
    const filtered = rows.filter((l: Record<string, unknown>) => {
      if (status && status !== 'all' && l.status !== status) return false;
      if (type && type !== 'all' && l.type !== type) return false;
      if (q) {
        const hay = `${l.reference} ${l.name} ${l.phone} ${l.type} ${JSON.stringify(l.details)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    res.json({ leads: filtered });
  });

  app.patch('/api/admin/leads/:id', requireAdmin, (req, res) => {
    const allowed = new Set(['new', 'contacted', 'confirmed', 'completed', 'cancelled']);
    const status = String(req.body?.status || '');
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    execute(db, 'UPDATE Lead SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ ok: true });
  });

  app.delete('/api/admin/leads/:id', requireAdmin, (req, res) => {
    execute(db, 'DELETE FROM Lead WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  app.get('/api/admin/leads/export', requireAdmin, (_req, res) => {
    const rows = queryAll<Record<string, unknown>>(db, 'SELECT * FROM Lead ORDER BY createdAt DESC');
    const header = ['Reference', 'Type', 'Name', 'Phone', 'Status', 'Details', 'CreatedAt'].join(',');
    const lines = rows.map((r) =>
      [r.reference, r.type, r.name, r.phone, r.status, r.details, r.createdAt].map(csvEscape).join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="naman-vedic-astro-leads.csv"');
    res.send([header, ...lines].join('\n'));
  });

  // Settings
  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    res.json({ settings: getSettingsMap(db) });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const entries = Object.entries(req.body?.settings || {});
    const now = new Date().toISOString();
    for (const [k, v] of entries) {
      if (typeof k === 'string' && typeof v === 'string' && k.length < 80) {
        execute(db, 'INSERT OR REPLACE INTO Setting (key, value, updatedAt) VALUES (?, ?, ?)', [k, v.slice(0, 4000), now]);
      }
    }
    res.json({ ok: true });
  });

  // FAQs & Testimonials
  app.get('/api/admin/content', requireAdmin, (_req, res) => {
    res.json({
      faqs: queryAll(db, 'SELECT * FROM Faq ORDER BY sortOrder ASC'),
      testimonials: queryAll(db, 'SELECT * FROM Testimonial ORDER BY sortOrder ASC'),
    });
  });

  app.post('/api/admin/faqs', requireAdmin, (req, res) => {
    const id = `faq-${crypto.randomUUID().slice(0, 8)}`;
    const b = req.body || {};
    execute(db, 'INSERT INTO Faq (id, questionEn, questionHi, answerEn, answerHi, sortOrder) VALUES (?, ?, ?, ?, ?, ?)', [
      id, String(b.questionEn || ''), String(b.questionHi || ''), String(b.answerEn || ''), String(b.answerHi || ''), Number(b.sortOrder ?? 0),
    ]);
    res.status(201).json({ ok: true, id });
  });

  app.delete('/api/admin/faqs/:id', requireAdmin, (req, res) => {
    execute(db, 'DELETE FROM Faq WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
    const id = `test-${crypto.randomUUID().slice(0, 8)}`;
    const b = req.body || {};
    execute(db, 'INSERT INTO Testimonial (id, name, city, quoteEn, quoteHi, photoUrl, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      id, String(b.name || ''), String(b.city || ''), String(b.quoteEn || ''), String(b.quoteHi || ''), String(b.photoUrl || ''), Number(b.sortOrder ?? 0),
    ]);
    res.status(201).json({ ok: true, id });
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const existing = queryOne<{ photoUrl: string }>(db, 'SELECT photoUrl FROM Testimonial WHERE id = ?', [req.params.id]);
    if (existing?.photoUrl) deleteOldUploadIfPresent(existing.photoUrl);
    execute(db, 'DELETE FROM Testimonial WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  });

  // Frontend Vite Dev Middleware OR Built Static Files
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Naman Vedic Astro running on http://localhost:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
