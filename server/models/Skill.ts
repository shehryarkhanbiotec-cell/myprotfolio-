import mongoose, { Schema, type Document } from 'mongoose';

export interface SkillDocument extends Document {
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'Tools';
  proficiency: number;
  experience: string;
  order: number;
}

const SkillSchema = new Schema<SkillDocument>({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: {
    type: String,
    enum: ['Frontend', 'Backend', 'Database', 'Tools'],
    required: true,
  },
  proficiency: { type: Number, min: 1, max: 100, required: true },
  experience: { type: String, required: true, trim: true, maxlength: 60 },
  order: { type: Number, default: 0 },
});

export const SkillModel =
  mongoose.models.Skill || mongoose.model<SkillDocument>('Skill', SkillSchema);
