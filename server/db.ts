import fs from 'node:fs';
import path from 'node:path';
import initSqlJs, { type Database } from 'sql.js';
import {
  DEFAULT_FAQS,
  DEFAULT_GALLERY,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
  DEFAULT_SITE_IMAGES,
  DEFAULT_SLIDES,
  DEFAULT_TESTIMONIALS,
  DEFAULT_YAGYAS,
} from './seed-data.js';

const DB_PATH = path.resolve(process.cwd(), 'dev.db');

let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

function persistDb(db: Database) {
  const data = db.export();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, Buffer.from(data));
  fs.renameSync(tmpPath, DB_PATH);
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS Setting (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS SiteImage (
  key TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  defaultUrl TEXT NOT NULL,
  alt TEXT NOT NULL,
  label TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Slide (
  id TEXT PRIMARY KEY,
  titleEn TEXT NOT NULL,
  titleHi TEXT NOT NULL,
  subtitleEn TEXT NOT NULL,
  subtitleHi TEXT NOT NULL,
  imageUrl TEXT NOT NULL,
  ctaLabelEn TEXT NOT NULL,
  ctaLabelHi TEXT NOT NULL,
  ctaLink TEXT NOT NULL,
  sortOrder INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS GalleryItem (
  id TEXT PRIMARY KEY,
  imageUrl TEXT NOT NULL,
  captionEn TEXT NOT NULL,
  captionHi TEXT NOT NULL,
  sortOrder INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Product (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  nameEn TEXT NOT NULL,
  nameHi TEXT NOT NULL,
  descriptionEn TEXT NOT NULL,
  descriptionHi TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 10,
  featured INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  certified INTEGER NOT NULL DEFAULT 1,
  imageUrl TEXT NOT NULL,
  gallery TEXT NOT NULL DEFAULT '[]',
  metadata TEXT NOT NULL DEFAULT '{}',
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS YagyaService (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  groupName TEXT NOT NULL,
  nameEn TEXT NOT NULL,
  nameHi TEXT NOT NULL,
  descriptionEn TEXT NOT NULL,
  descriptionHi TEXT NOT NULL,
  price INTEGER NOT NULL,
  durationEn TEXT NOT NULL,
  durationHi TEXT NOT NULL,
  modes TEXT NOT NULL DEFAULT '["home","temple","online"]',
  samagriEn TEXT NOT NULL DEFAULT '[]',
  samagriHi TEXT NOT NULL DEFAULT '[]',
  benefitsEn TEXT NOT NULL DEFAULT '[]',
  benefitsHi TEXT NOT NULL DEFAULT '[]',
  faqJson TEXT NOT NULL DEFAULT '[]',
  imageUrl TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Lead (
  id TEXT PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'new',
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Faq (
  id TEXT PRIMARY KEY,
  questionEn TEXT NOT NULL,
  questionHi TEXT NOT NULL,
  answerEn TEXT NOT NULL,
  answerHi TEXT NOT NULL,
  sortOrder INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS Testimonial (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  quoteEn TEXT NOT NULL,
  quoteHi TEXT NOT NULL,
  photoUrl TEXT DEFAULT '',
  sortOrder INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS PanchangCache (
  cacheKey TEXT PRIMARY KEY,
  dataJson TEXT NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS HoroscopeCache (
  cacheKey TEXT PRIMARY KEY,
  dataJson TEXT NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS AdminCredential (
  id TEXT PRIMARY KEY,
  passwordHash TEXT NOT NULL,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS UploadedImage (
  fileName TEXT PRIMARY KEY,
  mimeType TEXT NOT NULL,
  dataBase64 TEXT NOT NULL,
  sizeBytes INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL
);
`;

export function seedDatabase(db: Database) {
  const now = new Date().toISOString();

  // Settings
  const setStmt = db.prepare('INSERT OR IGNORE INTO Setting (key, value, updatedAt) VALUES (?, ?, ?)');
  for (const [k, v] of DEFAULT_SETTINGS) {
    setStmt.run([k, v, now]);
  }
  setStmt.free();

  // Site Images
  const imgStmt = db.prepare(
    'INSERT OR IGNORE INTO SiteImage (key, url, defaultUrl, alt, label, updatedAt) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const item of DEFAULT_SITE_IMAGES) {
    imgStmt.run([item.key, item.url, item.url, item.alt, item.label, now]);
  }
  imgStmt.free();

  // Slides (seed only if table is empty)
  const slideCount = (db.exec('SELECT COUNT(*) FROM Slide')[0]?.values[0]?.[0] as number) || 0;
  if (slideCount === 0) {
    const sStmt = db.prepare(
      'INSERT INTO Slide (id, titleEn, titleHi, subtitleEn, subtitleHi, imageUrl, ctaLabelEn, ctaLabelHi, ctaLink, sortOrder, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)'
    );
    for (const s of DEFAULT_SLIDES) {
      sStmt.run([s.id, s.titleEn, s.titleHi, s.subtitleEn, s.subtitleHi, s.imageUrl, s.ctaLabelEn, s.ctaLabelHi, s.ctaLink, s.sortOrder]);
    }
    sStmt.free();
  }

  // Gallery (seed only if empty)
  const galCount = (db.exec('SELECT COUNT(*) FROM GalleryItem')[0]?.values[0]?.[0] as number) || 0;
  if (galCount === 0) {
    const gStmt = db.prepare(
      'INSERT INTO GalleryItem (id, imageUrl, captionEn, captionHi, sortOrder, createdAt) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const g of DEFAULT_GALLERY) {
      gStmt.run([g.id, g.imageUrl, g.captionEn, g.captionHi, g.sortOrder, now]);
    }
    gStmt.free();
  }

  // Products (seed only if empty)
  const prodCount = (db.exec('SELECT COUNT(*) FROM Product')[0]?.values[0]?.[0] as number) || 0;
  if (prodCount === 0) {
    const pStmt = db.prepare(
      `INSERT INTO Product (id, slug, category, nameEn, nameHi, descriptionEn, descriptionHi, price, stock, featured, active, certified, imageUrl, gallery, metadata, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, '[]', ?, ?)`
    );
    for (const p of DEFAULT_PRODUCTS) {
      pStmt.run([
        p.id,
        p.slug,
        p.category,
        p.nameEn,
        p.nameHi,
        p.descriptionEn,
        p.descriptionHi,
        p.price,
        p.stock,
        p.featured ? 1 : 0,
        p.certified ? 1 : 0,
        p.imageUrl,
        JSON.stringify(p.metadata ?? {}),
        now,
      ]);
    }
    pStmt.free();
  }

  // Yagya Services (seed only if empty)
  const yagCount = (db.exec('SELECT COUNT(*) FROM YagyaService')[0]?.values[0]?.[0] as number) || 0;
  if (yagCount === 0) {
    const yStmt = db.prepare(
      `INSERT INTO YagyaService (id, slug, groupName, nameEn, nameHi, descriptionEn, descriptionHi, price, durationEn, durationHi, modes, samagriEn, samagriHi, benefitsEn, benefitsHi, faqJson, imageUrl, featured, active, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );
    for (const y of DEFAULT_YAGYAS) {
      yStmt.run([
        y.id,
        y.slug,
        y.groupName,
        y.nameEn,
        y.nameHi,
        y.descriptionEn,
        y.descriptionHi,
        y.price,
        y.durationEn,
        y.durationHi,
        y.modes,
        y.samagriEn,
        y.samagriHi,
        y.benefitsEn,
        y.benefitsHi,
        y.faqJson,
        y.imageUrl,
        y.featured ? 1 : 0,
        now,
      ]);
    }
    yStmt.free();
  }

  // FAQs
  const faqCount = (db.exec('SELECT COUNT(*) FROM Faq')[0]?.values[0]?.[0] as number) || 0;
  if (faqCount === 0) {
    const fStmt = db.prepare(
      'INSERT INTO Faq (id, questionEn, questionHi, answerEn, answerHi, sortOrder) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const f of DEFAULT_FAQS) {
      fStmt.run([f.id, f.questionEn, f.questionHi, f.answerEn, f.answerHi, f.sortOrder]);
    }
    fStmt.free();
  }

  // Testimonials
  const testCount = (db.exec('SELECT COUNT(*) FROM Testimonial')[0]?.values[0]?.[0] as number) || 0;
  if (testCount === 0) {
    const tStmt = db.prepare(
      'INSERT INTO Testimonial (id, name, city, quoteEn, quoteHi, photoUrl, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const t of DEFAULT_TESTIMONIALS) {
      tStmt.run([t.id, t.name, t.city, t.quoteEn, t.quoteHi, t.photoUrl, t.sortOrder]);
    }
    tStmt.free();
  }

  // NOTE: Lead table intentionally starts EMPTY (no fake leads).
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = (async () => {
      const SQL = await initSqlJs();
      let db: Database;
      if (fs.existsSync(DB_PATH)) {
        const buf = fs.readFileSync(DB_PATH);
        db = new SQL.Database(buf);
      } else {
        db = new SQL.Database();
      }
      db.run(SCHEMA_SQL);
      seedDatabase(db);
      persistDb(db);
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}

export function queryAll<T = Record<string, unknown>>(db: Database, sql: string, params: (string | number | null)[] = []): T[] {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export function queryOne<T = Record<string, unknown>>(db: Database, sql: string, params: (string | number | null)[] = []): T | null {
  const rows = queryAll<T>(db, sql, params);
  return rows[0] ?? null;
}

export function execute(db: Database, sql: string, params: (string | number | null)[] = []): void {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  persistDb(db);
}

export function getSettingsMap(db: Database): Record<string, string> {
  const rows = queryAll<{ key: string; value: string }>(db, 'SELECT key, value FROM Setting');
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}
