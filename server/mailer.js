import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight .env loader in case mailer.js is imported standalone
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
    console.warn('Could not read .env file in mailer.js:', err.message);
  }
}

loadEnvFile();

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendPasswordResetEmail({ to, code, name }) {
  if (!isSmtpConfigured()) {
    throw new Error('SMTP credentials are not configured');
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const displayName = name || to.split('@')[0];
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;

  await transporter.sendMail({
    from: `"SMOL Fine Jewellery" <${fromAddress}>`,
    to,
    subject: 'SMOL Account — Your Password Reset Code',
    text: `Hi ${displayName},\n\nUse this 6-digit code to reset your SMOL Jewellery password: ${code}\n\nThis code is valid for 15 minutes. If you did not request a password reset, you can safely ignore this email.\n\nWarm regards,\nSMOL — Beauty Beyond Trends`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 28px; background: #FBF8F4; border: 1px solid #E8DCCB; color: #2D2622;">
        <h2 style="color: #78182E; margin: 0 0 12px; font-weight: 500;">SMOL — Password Reset</h2>
        <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6;">Hi ${displayName},</p>
        <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6;">
          Enter the 6-digit verification code below on the SMOL website to reset your password:
        </p>
        <div style="margin: 22px 0; padding: 16px; background: #FFFFFF; border: 1px solid #D9C6AE; text-align: center; letter-spacing: 8px; font-family: monospace; font-size: 28px; font-weight: bold; color: #78182E;">
          ${code}
        </div>
        <p style="font-family: Arial, sans-serif; font-size: 12px; color: #6E5D53;">
          This code expires in 15 minutes. If you did not request a password reset, please ignore this email.
        </p>
      </div>
    `,
  });
}
