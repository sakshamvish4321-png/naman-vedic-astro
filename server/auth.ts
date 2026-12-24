import crypto from 'node:crypto';

/**
 * Default scrypt hash for the admin password (plaintext is never stored in git).
 * Can be overridden at runtime via ADMIN_PASSWORD or ADMIN_PASSWORD_HASH env vars.
 */
export const DEFAULT_ADMIN_PASSWORD_HASH =
  'a475464bab199b49059215631aae3256:525d48254ca0c9f8f0ce77e32cb485b6803f8cfcc10b59c82c11f02378ad7f5fb44887f9c67b9b3fe9188a408adce36c34c1e1fcfdca250da303d86bce35ef75';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !/^[0-9a-f]+$/i.test(keyHex) || keyHex.length !== 128) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function timingSafeEqualsStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export interface AdminAuthConfig {
  envPassword: string;
  envPasswordHash: string;
}

export function verifyAdminLogin(
  password: string,
  config: AdminAuthConfig,
  dbHash?: string | null
): boolean {
  if (!password) return false;
  if (config.envPassword.length > 0) {
    return timingSafeEqualsStr(password, config.envPassword);
  }
  if (config.envPasswordHash.length > 0) {
    return verifyPasswordHash(password, config.envPasswordHash);
  }
  if (dbHash) {
    return verifyPasswordHash(password, dbHash);
  }
  return verifyPasswordHash(password, DEFAULT_ADMIN_PASSWORD_HASH);
}
