import mongoose, { Schema, type Document } from 'mongoose';

export interface AdminConfigDocument extends Document {
  key: string;
  passwordHash: string;
  updatedAt: Date;
}

const AdminConfigSchema = new Schema<AdminConfigDocument>(
  {
    key: { type: String, required: true, unique: true, default: 'primary_admin' },
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

export const AdminConfigModel =
  mongoose.models.AdminConfig ||
  mongoose.model<AdminConfigDocument>('AdminConfig', AdminConfigSchema);
