import type { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import crypto from 'crypto';
import { isMongoConnected } from '../config/db.ts';
import { ProjectModel } from '../models/Project.ts';
import { memoryProjects, type ProjectRecord } from '../data/seedData.ts';

const ALLOWED_CATEGORIES = new Set(['Full Stack', 'Frontend', 'Backend']);

export function sanitizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) &&
    !trimmed.includes('..')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export async function getProjects(req: Request, res: Response): Promise<void> {
  try {
    const rawCategory = req.query.category;
    const categoryFilter =
      typeof rawCategory === 'string' && ALLOWED_CATEGORIES.has(rawCategory)
        ? rawCategory
        : undefined;

    if (isMongoConnected()) {
      const query = categoryFilter ? { category: categoryFilter } : {};
      const projects = await ProjectModel.find(query)
        .sort({ featured: -1, createdAt: -1 })
        .lean();
      res.json({ projects, source: 'mongodb' });
      return;
    }

    const filtered = categoryFilter
      ? memoryProjects.filter((p) => p.category === categoryFilter)
      : [...memoryProjects];

    filtered.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json({ projects: filtered, source: 'memory' });
  } catch (error) {
    console.error('[Projects] Failed to fetch projects:', error);
    res.status(500).json({ message: 'Unable to load projects right now.' });
  }
}

export async function createProject(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: 'Please correct the highlighted project fields.',
      errors: errors.array(),
    });
    return;
  }

  try {
    const title = String(req.body.title).trim();
    const summary = String(req.body.summary).trim();
    const description =
      typeof req.body.description === 'string' && req.body.description.trim()
        ? req.body.description.trim()
        : summary;
    const category = ALLOWED_CATEGORIES.has(req.body.category)
      ? (req.body.category as 'Full Stack' | 'Frontend' | 'Backend')
      : 'Full Stack';
    const rawStack = Array.isArray(req.body.techStack)
      ? req.body.techStack
      : typeof req.body.techStack === 'string'
        ? req.body.techStack.split(',')
        : [];
    const techStack = rawStack
      .filter((item: unknown): item is string => typeof item === 'string')
      .map((item: string) => item.trim())
      .filter(Boolean)
      .slice(0, 12);

    if (techStack.length === 0) {
      res.status(400).json({ message: 'At least one technology tag is required.' });
      return;
    }

    const imageUrl = sanitizeSafeUrl(req.body.imageUrl);
    const liveUrl = sanitizeSafeUrl(req.body.liveUrl);
    const githubUrl = sanitizeSafeUrl(req.body.githubUrl);
    const year =
      typeof req.body.year === 'string' && /^\d{4}$/.test(req.body.year.trim())
        ? req.body.year.trim()
        : String(new Date().getFullYear());
    const featured = Boolean(req.body.featured);

    if (isMongoConnected()) {
      const created = await ProjectModel.create({
        title,
        summary,
        description,
        category,
        techStack,
        imageUrl,
        liveUrl,
        githubUrl,
        featured,
        year,
      });
      res.status(201).json({ project: created, source: 'mongodb' });
      return;
    }

    const newProject: ProjectRecord = {
      _id: `proj_${crypto.randomBytes(6).toString('hex')}`,
      title,
      summary,
      description,
      category,
      techStack,
      imageUrl,
      liveUrl,
      githubUrl,
      featured,
      year,
      createdAt: new Date().toISOString(),
    };

    memoryProjects.unshift(newProject);
    res.status(201).json({ project: newProject, source: 'memory' });
  } catch (error) {
    console.error('[Projects] Failed to create project:', error);
    res.status(500).json({ message: 'Unable to save project right now.' });
  }
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ message: 'Project ID is required.' });
      return;
    }

    if (isMongoConnected()) {
      const deleted = await ProjectModel.findByIdAndDelete(id);
      if (!deleted) {
        res.status(404).json({ message: 'Project not found.' });
        return;
      }
      res.json({ message: 'Project deleted.' });
      return;
    }

    const index = memoryProjects.findIndex((item) => item._id === id);
    if (index === -1) {
      res.status(404).json({ message: 'Project not found.' });
      return;
    }

    memoryProjects.splice(index, 1);
    res.json({ message: 'Project deleted.' });
  } catch (error) {
    console.error('[Projects] Failed to delete project:', error);
    res.status(500).json({ message: 'Unable to delete project right now.' });
  }
}
