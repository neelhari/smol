import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight .env loader in case razorpay.js is imported standalone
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
    console.warn('Could not read .env file in razorpay.js:', err.message);
  }
}

loadEnvFile();

export function getRazorpayKeyId() {
  return process.env.RAZORPAY_KEY_ID || '';
}

function getRazorpayKeySecret() {
  return process.env.RAZORPAY_KEY_SECRET || '';
}

export function isRazorpayConfigured() {
  return Boolean(getRazorpayKeyId() && getRazorpayKeySecret());
}

export async function createRazorpayOrder({ amountInRupees, receipt, notes = {} }) {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay API credentials are not configured');
  }

  const amountPaise = Math.round(Number(amountInRupees || 0) * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    throw new Error('Order amount must be at least ₹1 for Razorpay payment');
  }

  const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: String(receipt || `SMOL-${Date.now()}`).slice(0, 40),
      notes,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    const errMsg = data?.error?.description || data?.message || `Razorpay order creation failed (${res.status})`;
    throw new Error(errMsg);
  }

  return data;
}

export function verifyRazorpaySignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  const keySecret = getRazorpayKeySecret();
  if (!keySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const receivedHex = String(razorpay_signature).trim();
  const bufA = Buffer.from(expectedHex, 'hex');
  const bufB = Buffer.from(receivedHex, 'hex');
  if (bufA.length !== bufB.length || expectedHex.length !== receivedHex.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufA, bufB);
}

export async function fetchRazorpayPayment(paymentId) {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay API credentials are not configured');
  }
  const cleanId = String(paymentId || '').trim();
  if (!cleanId) {
    throw new Error('Razorpay payment ID is required');
  }

  const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(cleanId)}`, {
    method: 'GET',
    headers: {
      Authorization: authHeader,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    const errMsg =
      data?.error?.description || data?.message || `Razorpay payment lookup failed (${res.status})`;
    throw new Error(errMsg);
  }

  return data;
}
