import type { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import crypto from 'crypto';
import { isMongoConnected } from '../config/db.ts';
import { MessageModel } from '../models/Message.ts';
import { memoryMessages, type MessageRecord } from '../data/seedData.ts';

export async function createContactMessage(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: 'Please review the form fields and try again.',
      errors: errors.array(),
    });
    return;
  }

  try {
    const name = String(req.body.name).trim();
    const email = String(req.body.email).trim().toLowerCase();
    const subject = String(req.body.subject).trim();
    const message = String(req.body.message).trim();

    if (isMongoConnected()) {
      const saved = await MessageModel.create({
        name,
        email,
        subject,
        message,
      });
      res.status(201).json({
        message: 'Thank you! Your message has been received.',
        id: saved._id,
        source: 'mongodb',
      });
      return;
    }

    const record: MessageRecord = {
      _id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };

    memoryMessages.unshift(record);
    res.status(201).json({
      message: 'Thank you! Your message has been received.',
      id: record._id,
      source: 'memory',
    });
  } catch (error) {
    console.error('[Contact] Failed to save contact message:', error);
    res.status(500).json({ message: 'Unable to submit your message right now.' });
  }
}
