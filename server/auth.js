import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight .env loader in case auth.js is imported standalone
function loadEnvFile() {
  try {
    const envPath = path.join(__dirname, '..', '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith("'") && val.endsWith("'")) ||
        (val.startsWith('"') && val.endsWith('"'))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('Could not read .env file in auth.js:', err.message);
  }
}

loadEnvFile();

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function getAuthSecret() {
  if (process.env.AUTH_SECRET && String(process.env.AUTH_SECRET).trim()) {
    return String(process.env.AUTH_SECRET).trim();
  }
  const seed = process.env.DB_PASSWORD || process.env.RAZORPAY_KEY_SECRET || 'smol-local-dev';
  return crypto.createHash('sha256').update(`${seed}:smol-auth-v1`).digest('hex');
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function normalizePhone(phone) {
  if (phone === undefined || phone === null) {
    return { valid: true, value: null };
  }
  const trimmed = String(phone).trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }
  const cleaned = trimmed.replace(/[\s()-]/g, '');
  if (!/^\+?\d{10,15}$/.test(cleaned)) {
    return {
      valid: false,
      value: null,
      error: 'Please enter a valid mobile number (10 to 15 digits)',
    };
  }
  return { valid: true, value: cleaned };
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !String(storedHash).includes(':')) {
    return false;
  }
  const [salt, expectedHex] = String(storedHash).split(':');
  if (!salt || !expectedHex) return false;
  const computedBuf = crypto.scryptSync(String(password), salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (computedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(computedBuf, expectedBuf);
}

export function signSessionToken(user) {
  const payload = {
    sub: user.id,
    email: normalizeEmail(user.email),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
  const actualBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload || !payload.sub || !payload.exp || Number(payload.exp) <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function signAdminToken(admin) {
  const payload = {
    sub: admin.id,
    email: normalizeEmail(admin.email),
    role: 'admin',
    exp: Date.now() + ADMIN_SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyAdminToken(token) {
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'admin') {
    return null;
  }
  return payload;
}

export function hashResetCode(code) {
  return crypto.createHash('sha256').update(String(code || '').trim()).digest('hex');
}

export function verifyResetCode(code, expectedHash) {
  if (!code || !expectedHash) return false;
  const computedBuf = Buffer.from(hashResetCode(code), 'hex');
  const expectedBuf = Buffer.from(String(expectedHash), 'hex');
  if (computedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(computedBuf, expectedBuf);
}

export function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name || '',
    email: row.email,
    phone: row.phone || '',
    created_at: row.created_at || null,
  };
}
