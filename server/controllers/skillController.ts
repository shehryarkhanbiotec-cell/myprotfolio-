import type { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import crypto from 'crypto';
import { isMongoConnected } from '../config/db.ts';
import { SkillModel } from '../models/Skill.ts';
import { memorySkills, type SkillRecord } from '../data/seedData.ts';

const ALLOWED_CATEGORIES = new Set(['Frontend', 'Backend', 'Database', 'Tools']);

export async function getSkills(req: Request, res: Response): Promise<void> {
  try {
    const rawCategory = req.query.category;
    const categoryFilter =
      typeof rawCategory === 'string' && ALLOWED_CATEGORIES.has(rawCategory)
        ? rawCategory
        : undefined;

    if (isMongoConnected()) {
      const query = categoryFilter ? { category: categoryFilter } : {};
      const skills = await SkillModel.find(query).sort({ order: 1 }).lean();
      res.json({ skills, source: 'mongodb' });
      return;
    }

    const skills = categoryFilter
      ? memorySkills.filter((s) => s.category === categoryFilter)
      : [...memorySkills];

    skills.sort((a, b) => a.order - b.order);
    res.json({ skills, source: 'memory' });
  } catch (error) {
    console.error('[Skills] Failed to fetch skills:', error);
    res.status(500).json({ message: 'Unable to load skills right now.' });
  }
}

export async function createSkill(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0]?.msg || 'Please review the skill fields.',
      errors: errors.array(),
    });
    return;
  }

  try {
    const name = String(req.body.name).trim();
    const category = ALLOWED_CATEGORIES.has(req.body.category)
      ? (req.body.category as 'Frontend' | 'Backend' | 'Database' | 'Tools')
      : 'Frontend';
    const proficiency = Math.min(100, Math.max(1, Number(req.body.proficiency) || 80));
    const experience = String(req.body.experience).trim();

    if (isMongoConnected()) {
      const count = await SkillModel.countDocuments();
      const created = await SkillModel.create({
        name,
        category,
        proficiency,
        experience,
        order: count + 1,
      });
      res.status(201).json({ skill: created, source: 'mongodb' });
      return;
    }

    const newSkill: SkillRecord = {
      _id: `skill_${crypto.randomBytes(6).toString('hex')}`,
      name,
      category,
      proficiency,
      experience,
      order: memorySkills.length + 1,
    };
    memorySkills.push(newSkill);
    res.status(201).json({ skill: newSkill, source: 'memory' });
  } catch (error) {
    console.error('[Skills] Failed to create skill:', error);
    res.status(500).json({ message: 'Unable to save skill right now.' });
  }
}

export async function deleteSkill(req: Request, res: Response): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ message: 'Skill ID is required.' });
      return;
    }

    if (isMongoConnected()) {
      const deleted = await SkillModel.findByIdAndDelete(id);
      if (!deleted) {
        res.status(404).json({ message: 'Skill not found.' });
        return;
      }
      res.json({ message: 'Skill deleted.' });
      return;
    }

    const index = memorySkills.findIndex((item) => item._id === id);
    if (index === -1) {
      res.status(404).json({ message: 'Skill not found.' });
      return;
    }

    memorySkills.splice(index, 1);
    res.json({ message: 'Skill deleted.' });
  } catch (error) {
    console.error('[Skills] Failed to delete skill:', error);
    res.status(500).json({ message: 'Unable to delete skill right now.' });
  }
}
