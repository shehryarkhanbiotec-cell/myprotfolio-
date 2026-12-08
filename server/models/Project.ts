import mongoose, { Schema, type Document } from 'mongoose';

export interface ProjectDocument extends Document {
  title: string;
  summary: string;
  description: string;
  category: 'Full Stack' | 'Frontend' | 'Backend';
  techStack: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  year: string;
  createdAt: Date;
}

const ProjectSchema = new Schema<ProjectDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    summary: { type: String, required: true, trim: true, maxlength: 240 },
    description: { type: String, required: true, trim: true, maxlength: 1800 },
    category: {
      type: String,
      enum: ['Full Stack', 'Frontend', 'Backend'],
      default: 'Full Stack',
    },
    techStack: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length > 0 && arr.length <= 12,
        message: 'Provide between 1 and 12 technologies.',
      },
    },
    imageUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    year: { type: String, default: '2026' },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const ProjectModel =
  mongoose.models.Project || mongoose.model<ProjectDocument>('Project', ProjectSchema);
