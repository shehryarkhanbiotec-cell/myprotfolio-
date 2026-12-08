export interface Project {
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

export interface Skill {
  _id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'Tools';
  proficiency: number;
  experience: string;
  order: number;
}

export interface ContactMessageRecord {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface CreateProjectPayload {
  title: string;
  summary: string;
  description: string;
  category: 'Full Stack' | 'Frontend' | 'Backend';
  techStack: string[];
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  year?: string;
}

export interface CreateSkillPayload {
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'Tools';
  proficiency: number;
  experience: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface AdminStatus {
  configured: boolean;
  envOverride: boolean;
  source: 'env' | 'database' | 'memory' | 'unclaimed';
  authenticated: boolean;
}

export interface ValidationErrorItem {
  path?: string;
  msg: string;
}

export class ApiError extends Error {
  errors?: ValidationErrorItem[];
  status: number;

  constructor(message: string, errors?: ValidationErrorItem[], status = 400) {
    super(message);
    this.name = 'ApiError';
    this.errors = errors;
    this.status = status;
  }
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      typeof data.message === 'string' ? data.message : 'Request failed. Please try again.',
      Array.isArray(data.errors) ? data.errors : undefined,
      response.status
    );
  }
  return data as T;
}

function authHeaders(adminToken: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken}`,
  };
}

export async function fetchProjects(category?: string): Promise<Project[]> {
  const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  const res = await fetch(`/api/projects${query}`);
  const data = await parseJsonResponse<{ projects: Project[] }>(res);
  return data.projects;
}

export async function createProject(
  payload: CreateProjectPayload,
  adminToken: string
): Promise<Project> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: authHeaders(adminToken),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ project: Project }>(res);
  return data.project;
}

export async function deleteProject(id: string, adminToken: string): Promise<void> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  await parseJsonResponse<{ message: string }>(res);
}

export async function fetchSkills(category?: string): Promise<Skill[]> {
  const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  const res = await fetch(`/api/skills${query}`);
  const data = await parseJsonResponse<{ skills: Skill[] }>(res);
  return data.skills;
}

export async function createSkill(
  payload: CreateSkillPayload,
  adminToken: string
): Promise<Skill> {
  const res = await fetch('/api/skills', {
    method: 'POST',
    headers: authHeaders(adminToken),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ skill: Skill }>(res);
  return data.skill;
}

export async function deleteSkill(id: string, adminToken: string): Promise<void> {
  const res = await fetch(`/api/skills/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  await parseJsonResponse<{ message: string }>(res);
}

export async function submitContactMessage(
  payload: ContactPayload
): Promise<{ message: string; id: string }> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ message: string; id: string }>(res);
}

export async function fetchAdminStatus(adminToken?: string | null): Promise<AdminStatus> {
  const headers: Record<string, string> = {};
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  const res = await fetch('/api/admin/status', { headers });
  return parseJsonResponse<AdminStatus>(res);
}

export async function setupAdminPassword(
  password: string
): Promise<{ token: string; message: string }> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonResponse<{ token: string; message: string }>(res);
}

export async function loginAdmin(
  password: string
): Promise<{ token: string; message: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonResponse<{ token: string; message: string }>(res);
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  adminToken: string
): Promise<{ token: string; message: string }> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: authHeaders(adminToken),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return parseJsonResponse<{ token: string; message: string }>(res);
}

export async function fetchAdminMessages(adminToken: string): Promise<ContactMessageRecord[]> {
  const res = await fetch('/api/admin/messages', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const data = await parseJsonResponse<{ messages: ContactMessageRecord[] }>(res);
  return data.messages;
}

export async function deleteAdminMessage(id: string, adminToken: string): Promise<void> {
  const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  await parseJsonResponse<{ message: string }>(res);
}

export async function uploadProjectImage(
  imageBase64: string,
  adminToken: string
): Promise<{ imageUrl: string }> {
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: authHeaders(adminToken),
    body: JSON.stringify({ imageBase64 }),
  });
  return parseJsonResponse<{ imageUrl: string }>(res);
}
