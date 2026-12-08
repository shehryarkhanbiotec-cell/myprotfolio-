import mongoose, { Schema, type Document } from 'mongoose';

export interface MessageDocument extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: Date;
}

const MessageSchema = new Schema<MessageDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const MessageModel =
  mongoose.models.Message || mongoose.model<MessageDocument>('Message', MessageSchema);
