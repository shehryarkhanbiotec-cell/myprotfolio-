import { isMongoConnected } from '../config/db.ts';
import { ProjectModel } from '../models/Project.ts';
import { SkillModel } from '../models/Skill.ts';

export interface ProjectRecord {
  _id: string;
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
  createdAt: string;
}

export interface SkillRecord {
  _id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'Tools';
  proficiency: number;
  experience: string;
  order: number;
}

export interface MessageRecord {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const INITIAL_PROJECTS: Omit<ProjectRecord, '_id' | 'createdAt'>[] = [
  {
    title: 'Personal Portfolio Website',
    summary: 'Full-stack portfolio with contact form and project management',
    description:
      'A responsive developer portfolio engineered with React, Tailwind CSS, and an Express + Mongoose REST API. Supports dynamic project publishing, skill categorization, validated contact inquiries with rate limiting, and dual light/dark editorial theming.',
    category: 'Full Stack',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    imageUrl: '/src/assets/images/project_portfolio_web_1796745161186.jpg',
    liveUrl: 'https://shehryarkhan.dev',
    githubUrl: 'https://github.com/shehryarkhanbiotec-cell',
    featured: true,
    year: '2026',
  },
  {
    title: 'CartCraft Commerce Suite',
    summary: 'Full-stack e-commerce storefront with inventory control and order analytics',
    description:
      'End-to-end retail platform featuring server-validated checkout workflows, product catalog filtering, role-based merchant inventory tools, and real-time order revenue summaries backed by indexed MongoDB aggregations.',
    category: 'Full Stack',
    techStack: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    imageUrl: '/src/assets/images/project_commerce_app_1796745161029.jpg',
    liveUrl: 'https://cartcraft-demo.example.com',
    githubUrl: 'https://github.com/shehryarkhanbiotec-cell',
    featured: true,
    year: '2025',
  },
  {
    title: 'StudyNotes',
    summary:
      'Higher-education study platform organizing lecture notes and book materials across semesters',
    description:
      'A centralized academic resource library built for university and college students. Organizes all subject notes, reference textbooks, and study guides across higher-education courses with fast search, semester categorization, and structured reading views.',
    category: 'Full Stack',
    techStack: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
    imageUrl: '/src/assets/images/project_task_board_1796745162397.jpg',
    liveUrl: 'https://studynotes-demo.example.com',
    githubUrl: 'https://github.com/shehryarkhanbiotec-cell',
    featured: true,
    year: '2026',
  },
];

export const INITIAL_SKILLS: Omit<SkillRecord, '_id'>[] = [
  { name: 'React.js', category: 'Frontend', proficiency: 92, experience: '3+ yrs', order: 1 },
  { name: 'TypeScript', category: 'Frontend', proficiency: 88, experience: '2+ yrs', order: 2 },
  { name: 'Tailwind CSS', category: 'Frontend', proficiency: 94, experience: '3+ yrs', order: 3 },
  { name: 'HTML5 & CSS3', category: 'Frontend', proficiency: 95, experience: '4+ yrs', order: 4 },
  { name: 'Node.js', category: 'Backend', proficiency: 90, experience: '3+ yrs', order: 5 },
  { name: 'Express.js', category: 'Backend', proficiency: 90, experience: '3+ yrs', order: 6 },
  { name: 'RESTful APIs', category: 'Backend', proficiency: 92, experience: '3+ yrs', order: 7 },
  { name: 'JWT & Security', category: 'Backend', proficiency: 85, experience: '2+ yrs', order: 8 },
  { name: 'MongoDB', category: 'Database', proficiency: 89, experience: '3+ yrs', order: 9 },
  { name: 'Mongoose ODM', category: 'Database', proficiency: 90, experience: '3+ yrs', order: 10 },
  { name: 'PostgreSQL', category: 'Database', proficiency: 80, experience: '1.5+ yrs', order: 11 },
  { name: 'Git & GitHub', category: 'Tools', proficiency: 91, experience: '3+ yrs', order: 12 },
  { name: 'Vite & Build Tooling', category: 'Tools', proficiency: 88, experience: '2+ yrs', order: 13 },
  { name: 'Docker Basics', category: 'Tools', proficiency: 76, experience: '1+ yr', order: 14 },
];

export const memoryProjects: ProjectRecord[] = INITIAL_PROJECTS.map((item, idx) => ({
  ...item,
  _id: `proj_${idx + 1}`,
  createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
}));

export const memorySkills: SkillRecord[] = INITIAL_SKILLS.map((item, idx) => ({
  ...item,
  _id: `skill_${idx + 1}`,
}));

export const memoryMessages: MessageRecord[] = [];

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!isMongoConnected()) {
    return;
  }

  try {
    const [projectCount, skillCount] = await Promise.all([
      ProjectModel.countDocuments(),
      SkillModel.countDocuments(),
    ]);

    if (projectCount === 0) {
      await ProjectModel.insertMany(INITIAL_PROJECTS);
      console.info('[DB] Seeded initial projects collection.');
    }

    if (skillCount === 0) {
      await SkillModel.insertMany(INITIAL_SKILLS);
      console.info('[DB] Seeded initial skills collection.');
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.warn(`[DB] Seeding skipped: ${message}`);
  }
}
