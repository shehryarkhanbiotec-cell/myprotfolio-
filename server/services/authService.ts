import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { isMongoConnected } from '../config/db.ts';
import { AdminConfigModel } from '../models/AdminConfig.ts';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const TOKEN_SIGNING_SECRET =
  process.env.ADMIN_TOKEN_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

let memoryAdminHash: string | null = null;
let claimInProgress = false;

export function getEnvAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value ? value : null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const actualBuf = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function verifyConstantTimeText(candidate: string, expected: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

export async function getStoredAdminHash(): Promise<string | null> {
  if (isMongoConnected()) {
    const doc = await AdminConfigModel.findOne({ key: 'primary_admin' }).lean();
    return doc?.passwordHash ?? null;
  }
  return memoryAdminHash;
}

export async function claimInitialAdminHash(passwordHash: string): Promise<boolean> {
  if (claimInProgress) return false;
  claimInProgress = true;
  try {
    if (getEnvAdminPassword()) {
      return false;
    }
    if (isMongoConnected()) {
      const existing = await AdminConfigModel.findOne({ key: 'primary_admin' }).lean();
      if (existing) return false;
      await AdminConfigModel.create({ key: 'primary_admin', passwordHash });
      return true;
    }
    if (memoryAdminHash) return false;
    memoryAdminHash = passwordHash;
    return true;
  } finally {
    claimInProgress = false;
  }
}

export async function updateStoredAdminHash(passwordHash: string): Promise<void> {
  if (isMongoConnected()) {
    await AdminConfigModel.findOneAndUpdate(
      { key: 'primary_admin' },
      { passwordHash },
      { upsert: true, new: true }
    );
    return;
  }
  memoryAdminHash = passwordHash;
}

export async function verifyAdminCredentials(password: string): Promise<boolean> {
  const envPass = getEnvAdminPassword();
  if (envPass) {
    return verifyConstantTimeText(password, envPass);
  }
  const storedHash = await getStoredAdminHash();
  if (!storedHash) return false;
  return verifyPasswordHash(password, storedHash);
}

export function signAdminToken(): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', iat: now, exp: now + TOKEN_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  try {
    const expectedSig = crypto
      .createHmac('sha256', TOKEN_SIGNING_SECRET)
      .update(payloadB64)
      .digest('base64url');
    const actualBuf = Buffer.from(sigB64);
    const expectedBuf = Buffer.from(expectedSig);
    if (actualBuf.length !== expectedBuf.length) return false;
    if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return false;

    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ message: 'Admin authentication required.' });
    return;
  }
  next();
}
