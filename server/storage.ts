import fs from 'node:fs';
import path from 'node:path';
import type { Database } from 'sql.js';
import { execute, queryAll, queryOne } from './db.js';

export const STORAGE_ROOT_DIR = path.resolve(process.cwd(), 'storage');
export const STORAGE_UPLOADS_DIR = path.resolve(STORAGE_ROOT_DIR, 'uploads');
export const PUBLIC_UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

const GITHUB_API_BASE = 'https://api.github.com';

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export interface GitHubStorageConfig {
  token: string;
  repo: string;
  branch: string;
  storageDir: string;
}

export function getGitHubStorageConfig(): GitHubStorageConfig {
  return {
    token: (process.env.GITHUB_TOKEN || '').trim(),
    repo: (process.env.GITHUB_REPO || 'sakshamvish4321-png/naman-vedic-astro').trim(),
    branch: (process.env.GITHUB_BRANCH || 'main').trim(),
    storageDir: (process.env.GITHUB_STORAGE_DIR || 'storage/uploads').replace(/^\/+|\/+$/g, ''),
  };
}

export function ensureStorageDirs() {
  fs.mkdirSync(STORAGE_UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });
}

export function sanitizeUploadFilename(rawName: string): string | null {
  const base = path.basename(rawName || '');
  if (!/^[a-zA-Z0-9._-]+$/.test(base) || base.startsWith('.')) return null;
  const ext = path.extname(base).toLowerCase();
  if (!MIME_BY_EXT[ext]) return null;
  return base;
}

export function getMimeTypeForFilename(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function getSafeStoragePath(dir: string, fileName: string): string | null {
  const safe = sanitizeUploadFilename(fileName);
  if (!safe) return null;
  const resolved = path.resolve(dir, safe);
  if (!resolved.startsWith(dir + path.sep)) return null;
  return resolved;
}

function githubHeaders(token: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'naman-vedic-astro-storage',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function getGitHubFileSha(cfg: GitHubStorageConfig, repoPath: string): Promise<string | null> {
  const url = `${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${repoPath}?ref=${encodeURIComponent(cfg.branch)}`;
  const res = await fetch(url, {
    headers: githubHeaders(cfg.token),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { sha?: string };
  return data.sha || null;
}

async function pushFileToGitHub(fileName: string, buffer: Buffer): Promise<{ synced: boolean; error?: string }> {
  const cfg = getGitHubStorageConfig();
  if (!cfg.token || !cfg.repo) {
    return { synced: false };
  }
  const repoPath = `${cfg.storageDir}/${fileName}`;
  try {
    const existingSha = await getGitHubFileSha(cfg, repoPath);
    const url = `${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${repoPath}`;
    const body: Record<string, string> = {
      message: `[skip ci] Save uploaded image ${fileName}`,
      content: buffer.toString('base64'),
      branch: cfg.branch,
    };
    if (existingSha) body.sha = existingSha;

    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        ...githubHeaders(cfg.token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { synced: false, error: `GitHub API ${res.status}: ${errText.slice(0, 180)}` };
    }
    return { synced: true };
  } catch (err) {
    return { synced: false, error: err instanceof Error ? err.message : 'GitHub upload failed' };
  }
}

async function deleteFileFromGitHub(fileName: string): Promise<void> {
  const cfg = getGitHubStorageConfig();
  if (!cfg.token || !cfg.repo) return;
  const repoPath = `${cfg.storageDir}/${fileName}`;
  try {
    const sha = await getGitHubFileSha(cfg, repoPath);
    if (!sha) return;
    const url = `${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${repoPath}`;
    await fetch(url, {
      method: 'DELETE',
      headers: {
        ...githubHeaders(cfg.token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `[skip ci] Remove deleted image ${fileName}`,
        sha,
        branch: cfg.branch,
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // ignore remote cleanup errors
  }
}

async function fetchImageFromGitHub(fileName: string): Promise<Buffer | null> {
  const cfg = getGitHubStorageConfig();
  if (!cfg.repo) return null;
  const repoPath = `${cfg.storageDir}/${fileName}`;
  try {
    if (cfg.token) {
      const apiUrl = `${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${repoPath}?ref=${encodeURIComponent(cfg.branch)}`;
      const res = await fetch(apiUrl, {
        headers: githubHeaders(cfg.token),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = (await res.json()) as { content?: string; encoding?: string };
        if (data.content && data.encoding === 'base64') {
          return Buffer.from(data.content.replace(/\n/g, ''), 'base64');
        }
      }
    }
    const rawUrl = `https://raw.githubusercontent.com/${cfg.repo}/${encodeURIComponent(cfg.branch)}/${repoPath}`;
    const rawRes = await fetch(rawUrl, { signal: AbortSignal.timeout(8000) });
    if (!rawRes.ok) return null;
    const ab = await rawRes.arrayBuffer();
    return Buffer.from(ab);
  } catch {
    return null;
  }
}

export async function saveUploadedImage(
  db: Database,
  fileName: string,
  buffer: Buffer,
  mimeType: string
): Promise<{ url: string; githubSynced: boolean; githubError?: string }> {
  const safeName = sanitizeUploadFilename(fileName);
  if (!safeName) {
    throw new Error('Invalid image filename.');
  }
  ensureStorageDirs();

  const storagePath = getSafeStoragePath(STORAGE_UPLOADS_DIR, safeName);
  const publicPath = getSafeStoragePath(PUBLIC_UPLOADS_DIR, safeName);
  if (!storagePath || !publicPath) {
    throw new Error('Invalid image destination path.');
  }

  fs.writeFileSync(storagePath, buffer);
  fs.writeFileSync(publicPath, buffer);

  execute(
    db,
    'INSERT OR REPLACE INTO UploadedImage (fileName, mimeType, dataBase64, sizeBytes, createdAt) VALUES (?, ?, ?, ?, ?)',
    [safeName, mimeType, buffer.toString('base64'), buffer.length, new Date().toISOString()]
  );

  const gh = await pushFileToGitHub(safeName, buffer);
  if (gh.error) {
    console.warn(`GitHub storage sync warning for ${safeName}: ${gh.error}`);
  }

  return {
    url: `/uploads/${safeName}`,
    githubSynced: gh.synced,
    githubError: gh.error,
  };
}

export async function loadStoredImage(
  db: Database,
  rawFileName: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const safeName = sanitizeUploadFilename(rawFileName);
  if (!safeName) return null;
  ensureStorageDirs();

  const mimeType = getMimeTypeForFilename(safeName);
  const storagePath = getSafeStoragePath(STORAGE_UPLOADS_DIR, safeName);
  const publicPath = getSafeStoragePath(PUBLIC_UPLOADS_DIR, safeName);

  if (storagePath && fs.existsSync(storagePath)) {
    return { buffer: fs.readFileSync(storagePath), mimeType };
  }
  if (publicPath && fs.existsSync(publicPath)) {
    const buf = fs.readFileSync(publicPath);
    if (storagePath) fs.writeFileSync(storagePath, buf);
    return { buffer: buf, mimeType };
  }

  const row = queryOne<{ mimeType: string; dataBase64: string }>(
    db,
    'SELECT mimeType, dataBase64 FROM UploadedImage WHERE fileName = ?',
    [safeName]
  );
  if (row?.dataBase64) {
    const buf = Buffer.from(row.dataBase64, 'base64');
    if (storagePath) fs.writeFileSync(storagePath, buf);
    if (publicPath) fs.writeFileSync(publicPath, buf);
    return { buffer: buf, mimeType: row.mimeType || mimeType };
  }

  const remoteBuf = await fetchImageFromGitHub(safeName);
  if (remoteBuf && remoteBuf.length > 0) {
    if (storagePath) fs.writeFileSync(storagePath, remoteBuf);
    if (publicPath) fs.writeFileSync(publicPath, remoteBuf);
    execute(
      db,
      'INSERT OR REPLACE INTO UploadedImage (fileName, mimeType, dataBase64, sizeBytes, createdAt) VALUES (?, ?, ?, ?, ?)',
      [safeName, mimeType, remoteBuf.toString('base64'), remoteBuf.length, new Date().toISOString()]
    );
    return { buffer: remoteBuf, mimeType };
  }

  return null;
}

export function deleteStoredImage(db: Database, url: string | undefined | null): void {
  if (!url) return;
  if (!url.startsWith('/uploads/') && !url.startsWith('/storage/')) return;
  const safeName = sanitizeUploadFilename(path.basename(url));
  if (!safeName) return;

  const storagePath = getSafeStoragePath(STORAGE_UPLOADS_DIR, safeName);
  const publicPath = getSafeStoragePath(PUBLIC_UPLOADS_DIR, safeName);
  for (const p of [storagePath, publicPath]) {
    if (p && fs.existsSync(p)) {
      try {
        fs.unlinkSync(p);
      } catch {
        // ignore unlink errors
      }
    }
  }
  execute(db, 'DELETE FROM UploadedImage WHERE fileName = ?', [safeName]);
  void deleteFileFromGitHub(safeName);
}

export function listStoredImages(db: Database): Array<{
  fileName: string;
  url: string;
  storageUrl: string;
  sizeBytes: number;
  createdAt: string;
}> {
  ensureStorageDirs();
  const byName = new Map<string, { fileName: string; url: string; storageUrl: string; sizeBytes: number; createdAt: string }>();

  const dbRows = queryAll<{ fileName: string; sizeBytes: number; createdAt: string }>(
    db,
    'SELECT fileName, sizeBytes, createdAt FROM UploadedImage ORDER BY createdAt DESC'
  );
  for (const r of dbRows) {
    byName.set(r.fileName, {
      fileName: r.fileName,
      url: `/uploads/${r.fileName}`,
      storageUrl: `/storage/${r.fileName}`,
      sizeBytes: Number(r.sizeBytes || 0),
      createdAt: r.createdAt,
    });
  }

  for (const dir of [STORAGE_UPLOADS_DIR, PUBLIC_UPLOADS_DIR]) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      const safe = sanitizeUploadFilename(entry);
      if (!safe || byName.has(safe)) continue;
      const stat = fs.statSync(path.join(dir, safe));
      byName.set(safe, {
        fileName: safe,
        url: `/uploads/${safe}`,
        storageUrl: `/storage/${safe}`,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
      });
    }
  }

  return Array.from(byName.values());
}
