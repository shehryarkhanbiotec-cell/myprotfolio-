import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  createProject,
  deleteProject,
  getProjects,
} from '../controllers/projectController.ts';
import { createSkill, deleteSkill, getSkills } from '../controllers/skillController.ts';
import { createContactMessage } from '../controllers/contactController.ts';
import {
  changeAdminPassword,
  deleteAdminMessage,
  getAdminMessages,
  getAdminStatus,
  loginAdmin,
  setupAdminPassword,
  uploadProjectImage,
} from '../controllers/adminController.ts';
import { requireAdmin } from '../services/authService.ts';

const router = Router();

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many submissions from this client. Please wait a few minutes.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait a few minutes.' },
});

const validateProject = [
  body('title')
    .isString()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Title must be between 2 and 120 characters.'),
  body('summary')
    .isString()
    .trim()
    .isLength({ min: 8, max: 240 })
    .withMessage('Summary must be between 8 and 240 characters.'),
  body('description')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 1800 })
    .withMessage('Description cannot exceed 1800 characters.'),
  body('category')
    .optional()
    .isIn(['Full Stack', 'Frontend', 'Backend'])
    .withMessage('Category must be Full Stack, Frontend, or Backend.'),
  body('techStack')
    .custom((value) => {
      if (Array.isArray(value)) return value.length > 0 && value.length <= 12;
      if (typeof value === 'string') return value.trim().length > 0;
      return false;
    })
    .withMessage('Please provide at least one technology.'),
  body('imageUrl')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .custom((val) => {
      if ((val.startsWith('/uploads/') || val.startsWith('/src/assets/')) && !val.includes('..')) {
        return true;
      }
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    })
    .withMessage('Image URL must be an uploaded asset or valid http/https address.'),
  body('liveUrl')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Live URL must be a valid http or https address.'),
  body('githubUrl')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('GitHub URL must be a valid http or https address.'),
];

const validateSkill = [
  body('name')
    .isString()
    .trim()
    .isLength({ min: 1, max: 80 })
    .withMessage('Skill name must be between 1 and 80 characters.'),
  body('category')
    .isIn(['Frontend', 'Backend', 'Database', 'Tools'])
    .withMessage('Category must be Frontend, Backend, Database, or Tools.'),
  body('proficiency')
    .isInt({ min: 1, max: 100 })
    .withMessage('Proficiency must be a number between 1 and 100.'),
  body('experience')
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage('Experience label is required (e.g. 2+ yrs).'),
];

const validateContact = [
  body('name')
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Please enter your name (2–100 characters).'),
  body('email')
    .isString()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address.'),
  body('subject')
    .isString()
    .trim()
    .isLength({ min: 3, max: 160 })
    .withMessage('Subject must be between 3 and 160 characters.'),
  body('message')
    .isString()
    .trim()
    .isLength({ min: 10, max: 3000 })
    .withMessage('Message must be between 10 and 3000 characters.'),
];

const validateAdminPasswordBody = [
  body('password')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.'),
];

const validateChangePasswordBody = [
  body('currentPassword')
    .isString()
    .isLength({ min: 1, max: 128 })
    .withMessage('Current password is required.'),
  body('newPassword')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters.'),
];

// Public portfolio endpoints
router.get('/projects', getProjects);
router.get('/skills', getSkills);
router.post('/contact', writeLimiter, validateContact, createContactMessage);

// Admin authentication endpoints
router.get('/admin/status', getAdminStatus);
router.post('/admin/setup', authLimiter, validateAdminPasswordBody, setupAdminPassword);
router.post('/admin/login', authLimiter, validateAdminPasswordBody, loginAdmin);

// Protected admin management endpoints
router.post('/projects', requireAdmin, writeLimiter, validateProject, createProject);
router.delete('/projects/:id', requireAdmin, deleteProject);
router.post('/skills', requireAdmin, writeLimiter, validateSkill, createSkill);
router.delete('/skills/:id', requireAdmin, deleteSkill);
router.get('/admin/messages', requireAdmin, getAdminMessages);
router.delete('/admin/messages/:id', requireAdmin, deleteAdminMessage);
router.post('/admin/change-password', requireAdmin, authLimiter, validateChangePasswordBody, changeAdminPassword);
router.post('/admin/upload', requireAdmin, writeLimiter, uploadProjectImage);

export default router;
