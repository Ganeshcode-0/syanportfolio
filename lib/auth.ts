import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';
import { kvGet, kvSet } from './cloud-kv';

const DATA_DIR = path.join(process.cwd(), 'data');
const SECRET_FILE = path.join(DATA_DIR, 'session-secret.txt');
const AUTH_KV_KEY = 'roxy_portfolio_auth';

export const SESSION_COOKIE_NAME = 'roxy_portfolio_session';

interface StoredAuth {
  email: string;
  passwordHash: string;
  salt: string;
  updatedAt: string;
}

const DEFAULT_EMAIL = (process.env.ADMIN_EMAIL || 'admin@sayn.com').toLowerCase();
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

async function getSessionSecret(): Promise<string> {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  try {
    const existing = await fs.readFile(SECRET_FILE, 'utf8');
    if (existing.trim().length >= 32) return existing.trim();
  } catch {
    // Generate local secret
  }
  const generated = crypto.randomBytes(32).toString('hex');
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SECRET_FILE, generated, 'utf8');
  } catch {
    // Fallback in read-only environments if SESSION_SECRET wasn't set
  }
  return generated;
}

async function getOrInitAuth(): Promise<StoredAuth> {
  try {
    const existing = await kvGet<StoredAuth>(AUTH_KV_KEY, 'auth.json');
    if (existing?.email && existing?.passwordHash && existing?.salt) {
      const legacyEmails = ['admin@ryanedits.com', 'admin@syanedits.com'];
      if (
        !process.env.ADMIN_EMAIL &&
        legacyEmails.includes(existing.email.toLowerCase())
      ) {
        const migrated: StoredAuth = {
          ...existing,
          email: DEFAULT_EMAIL,
          updatedAt: new Date().toISOString(),
        };
        try {
          await kvSet(AUTH_KV_KEY, 'auth.json', migrated);
        } catch {
          // Ignore read-only fallback
        }
        return migrated;
      }
      return existing;
    }
  } catch {
    // Seed default credentials
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const initial: StoredAuth = {
    email: DEFAULT_EMAIL,
    salt,
    passwordHash: hashPassword(DEFAULT_PASSWORD, salt),
    updatedAt: new Date().toISOString(),
  };

  try {
    await kvSet(AUTH_KV_KEY, 'auth.json', initial);
  } catch {
    // Ignore read-only fallback
  }
  return initial;
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: boolean; email: string }> {
  const auth = await getOrInitAuth();
  const normalizedEmail = emailInput.trim().toLowerCase();
  if (normalizedEmail !== auth.email.toLowerCase()) {
    return { ok: false, email: '' };
  }

  const candidateHash = hashPassword(passwordInput, auth.salt);
  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(auth.passwordHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, email: '' };
  }
  return { ok: true, email: auth.email };
}

export async function updateAdminCredentials(
  currentPassword: string,
  newEmail: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const auth = await getOrInitAuth();
  const check = await verifyAdminCredentials(auth.email, currentPassword);
  if (!check.ok) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const cleanEmail = (newEmail || auth.email).trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please provide a valid admin email.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const updated: StoredAuth = {
    email: cleanEmail,
    salt,
    passwordHash: hashPassword(newPassword, salt),
    updatedAt: new Date().toISOString(),
  };

  await kvSet(AUTH_KV_KEY, 'auth.json', updated);
  return { ok: true };
}

export async function createSessionToken(email: string): Promise<string> {
  const secret = await getSessionSecret();
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export async function verifySessionToken(
  token: string | undefined
): Promise<{ valid: boolean; email?: string }> {
  if (!token || !token.includes('.')) return { valid: false };
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return { valid: false };

  try {
    const secret = await getSessionSecret();
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { valid: false };
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!decoded.exp || decoded.exp < Date.now()) {
      return { valid: false };
    }
    return { valid: true, email: decoded.email };
  } catch {
    return { valid: false };
  }
}

export async function getAdminSession(): Promise<{ authenticated: boolean; email?: string }> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const res = await verifySessionToken(token);
  if (!res.valid) return { authenticated: false };
  return { authenticated: true, email: res.email };
}
