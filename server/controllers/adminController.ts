import type { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { isMongoConnected } from '../config/db.ts';
import { MessageModel } from '../models/Message.ts';
import { memoryMessages } from '../data/seedData.ts';
import {
  claimInitialAdminHash,
  extractBearerToken,
  getEnvAdminPassword,
  getStoredAdminHash,
  hashPassword,
  signAdminToken,
  updateStoredAdminHash,
  verifyAdminCredentials,
  verifyAdminToken,
} from '../services/authService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../../public/uploads');

function detectImageExtension(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export async function getAdminStatus(req: Request, res: Response): Promise<void> {
  try {
    const envConfigured = Boolean(getEnvAdminPassword());
    const storedHash = await getStoredAdminHash();
    const configured = envConfigured || Boolean(storedHash);
    const source = envConfigured
      ? 'env'
      : storedHash
        ? isMongoConnected()
          ? 'database'
          : 'memory'
        : 'unclaimed';

    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifyAdminToken(token));

    res.json({
      configured,
      envOverride: envConfigured,
      source,
      authenticated,
    });
  } catch (error) {
    console.error('[Admin] Status check error:', error);
    res.status(500).json({ message: 'Unable to check admin status.' });
  }
}

export async function setupAdminPassword(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0]?.msg || 'Invalid password format.',
      errors: errors.array(),
    });
    return;
  }

  try {
    if (getEnvAdminPassword()) {
      res.status(409).json({
        message: 'Admin password is already managed by the server environment secret.',
      });
      return;
    }

    const password = String(req.body.password);
    const passwordHash = hashPassword(password);
    const claimed = await claimInitialAdminHash(passwordHash);

    if (!claimed) {
      res.status(409).json({
        message: 'Admin access has already been claimed. Please sign in with your password.',
      });
      return;
    }

    const token = signAdminToken();
    res.status(201).json({
      token,
      message: 'Admin password created and session unlocked.',
    });
  } catch (error) {
    console.error('[Admin] Setup error:', error);
    res.status(500).json({ message: 'Unable to complete admin setup.' });
  }
}

export async function loginAdmin(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0]?.msg || 'Please enter your admin password.',
      errors: errors.array(),
    });
    return;
  }

  try {
    const envConfigured = Boolean(getEnvAdminPassword());
    const storedHash = await getStoredAdminHash();
    if (!envConfigured && !storedHash) {
      res.status(400).json({
        message: 'Admin password is not configured yet. Set up your initial password first.',
      });
      return;
    }

    const password = String(req.body.password);
    const valid = await verifyAdminCredentials(password);
    if (!valid) {
      res.status(401).json({ message: 'Incorrect admin password.' });
      return;
    }

    const token = signAdminToken();
    res.json({
      token,
      message: 'Signed in as admin.',
    });
  } catch (error) {
    console.error('[Admin] Login error:', error);
    res.status(500).json({ message: 'Unable to sign in right now.' });
  }
}

export async function changeAdminPassword(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0]?.msg || 'Please review your password inputs.',
      errors: errors.array(),
    });
    return;
  }

  try {
    if (getEnvAdminPassword()) {
      res.status(400).json({
        message:
          'ADMIN_PASSWORD is set in server environment secrets. Update it in Settings → Secrets.',
      });
      return;
    }

    const currentPassword = String(req.body.currentPassword);
    const newPassword = String(req.body.newPassword);

    const valid = await verifyAdminCredentials(currentPassword);
    if (!valid) {
      res.status(401).json({ message: 'Current password is incorrect.' });
      return;
    }

    const nextHash = hashPassword(newPassword);
    await updateStoredAdminHash(nextHash);

    const token = signAdminToken();
    res.json({
      token,
      message: 'Admin password updated successfully.',
    });
  } catch (error) {
    console.error('[Admin] Change password error:', error);
    res.status(500).json({ message: 'Unable to update admin password.' });
  }
}

export async function getAdminMessages(_req: Request, res: Response): Promise<void> {
  try {
    if (isMongoConnected()) {
      const messages = await MessageModel.find().sort({ createdAt: -1 }).lean();
      res.json({ messages, source: 'mongodb' });
      return;
    }

    const messages = [...memoryMessages].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ messages, source: 'memory' });
  } catch (error) {
    console.error('[Admin] Fetch messages error:', error);
    res.status(500).json({ message: 'Unable to load contact messages.' });
  }
}

export async function deleteAdminMessage(req: Request, res: Response): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ message: 'Message ID is required.' });
      return;
    }

    if (isMongoConnected()) {
      const deleted = await MessageModel.findByIdAndDelete(id);
      if (!deleted) {
        res.status(404).json({ message: 'Message not found.' });
        return;
      }
      res.json({ message: 'Message deleted.' });
      return;
    }

    const index = memoryMessages.findIndex((item) => item._id === id);
    if (index === -1) {
      res.status(404).json({ message: 'Message not found.' });
      return;
    }
    memoryMessages.splice(index, 1);
    res.json({ message: 'Message deleted.' });
  } catch (error) {
    console.error('[Admin] Delete message error:', error);
    res.status(500).json({ message: 'Unable to delete message.' });
  }
}

export async function uploadProjectImage(req: Request, res: Response): Promise<void> {
  try {
    const raw = req.body?.imageBase64;
    if (typeof raw !== 'string' || !raw.trim()) {
      res.status(400).json({ message: 'Please select an image file to upload.' });
      return;
    }

    const cleaned = raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buffer = Buffer.from(cleaned, 'base64');

    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ message: 'Image must be a valid file under 2 MB.' });
      return;
    }

    const ext = detectImageExtension(buffer);
    if (!ext) {
      res.status(400).json({ message: 'Only PNG, JPEG, or WebP images are supported.' });
      return;
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const filename = `proj_${crypto.randomBytes(12).toString('hex')}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);

    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ message: 'Invalid file destination.' });
      return;
    }

    await fs.writeFile(targetPath, buffer);
    res.status(201).json({ imageUrl: `/uploads/${filename}` });
  } catch (error) {
    console.error('[Admin] Image upload error:', error);
    res.status(500).json({ message: 'Unable to upload image right now.' });
  }
}
