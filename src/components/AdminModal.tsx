import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ApiError,
  changeAdminPassword,
  createProject,
  createSkill,
  deleteAdminMessage,
  deleteProject,
  deleteSkill,
  fetchAdminMessages,
  fetchAdminStatus,
  loginAdmin,
  setupAdminPassword,
  uploadProjectImage,
  type AdminStatus,
  type ContactMessageRecord,
  type Project,
  type Skill,
} from '../services/api';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  projects: Project[];
  skills: Skill[];
  onRefreshProjects: () => Promise<void>;
  onRefreshSkills: () => Promise<void>;
}

type AdminTab = 'projects' | 'skills' | 'messages' | 'security';

export default function AdminModal({
  open,
  onClose,
  adminToken,
  onSetAdminToken,
  projects,
  skills,
  onRefreshProjects,
  onRefreshSkills,
}: AdminModalProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');

  // Setup & Login form state
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Project creation form state
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState<'Full Stack' | 'Frontend' | 'Backend'>(
    'Full Stack'
  );
  const [projTech, setProjTech] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projGithub, setProjGithub] = useState('');
  const [projLive, setProjLive] = useState('');
  const [projImageUrl, setProjImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [projSubmitting, setProjSubmitting] = useState(false);
  const [projFeedback, setProjFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  // Skill creation form state
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState<'Frontend' | 'Backend' | 'Database' | 'Tools'>(
    'Frontend'
  );
  const [skillProficiency, setSkillProficiency] = useState('85');
  const [skillExperience, setSkillExperience] = useState('');
  const [skillSubmitting, setSkillSubmitting] = useState(false);
  const [skillFeedback, setSkillFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  // Messages state
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  // Change password state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  // Two-click delete confirmation ID
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadStatus = async () => {
    setStatusLoading(true);
    setAuthError(null);
    try {
      const nextStatus = await fetchAdminStatus(adminToken);
      setStatus(nextStatus);
      if (adminToken && !nextStatus.authenticated) {
        onSetAdminToken(null);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to check admin status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!adminToken) return;
    setMessagesLoading(true);
    setMessagesError(null);
    try {
      const list = await fetchAdminMessages(adminToken);
      setMessages(list);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSetAdminToken(null);
        return;
      }
      setMessagesError(err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadStatus();
      setConfirmDeleteId(null);
      setAuthNotice(null);
    }
  }, [open]);

  useEffect(() => {
    if (open && adminToken && activeTab === 'messages') {
      void loadMessages();
    }
  }, [open, adminToken, activeTab]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSetup = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const result = await setupAdminPassword(passwordInput);
      onSetAdminToken(result.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthNotice(result.message);
      await loadStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
      await loadStatus();
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (!passwordInput) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const result = await loginAdmin(passwordInput);
      onSetAdminToken(result.token);
      setPasswordInput('');
      setAuthNotice(result.message);
      await loadStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = () => {
    onSetAdminToken(null);
    setMessages([]);
    setAuthNotice(null);
    setAuthError(null);
    setConfirmDeleteId(null);
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !adminToken) return;
    if (file.size > 2 * 1024 * 1024) {
      setProjFeedback({ type: 'error', text: 'Please select an image smaller than 2 MB.' });
      return;
    }

    setUploadingImage(true);
    setProjFeedback(null);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const res = await uploadProjectImage(base64, adminToken);
      setProjImageUrl(res.imageUrl);
      setProjFeedback({ type: 'success', text: 'Cover image uploaded.' });
    } catch (err) {
      setProjFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleCreateProject = async (event: FormEvent) => {
    event.preventDefault();
    if (!adminToken) return;
    setProjFeedback(null);

    const techStack = projTech
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (projTitle.trim().length < 2) {
      setProjFeedback({ type: 'error', text: 'Title must be at least 2 characters.' });
      return;
    }
    if (projSummary.trim().length < 8) {
      setProjFeedback({ type: 'error', text: 'Summary must be at least 8 characters.' });
      return;
    }
    if (techStack.length === 0) {
      setProjFeedback({ type: 'error', text: 'Enter at least one technology.' });
      return;
    }

    setProjSubmitting(true);
    try {
      await createProject(
        {
          title: projTitle.trim(),
          summary: projSummary.trim(),
          description: projDesc.trim() || projSummary.trim(),
          category: projCategory,
          techStack,
          imageUrl: projImageUrl.trim() || undefined,
          githubUrl: projGithub.trim() || undefined,
          liveUrl: projLive.trim() || undefined,
          year: String(new Date().getFullYear()),
        },
        adminToken
      );
      setProjTitle('');
      setProjTech('');
      setProjSummary('');
      setProjDesc('');
      setProjGithub('');
      setProjLive('');
      setProjImageUrl('');
      setProjFeedback({ type: 'success', text: 'Project published to portfolio.' });
      await onRefreshProjects();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSetAdminToken(null);
        return;
      }
      setProjFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save project.',
      });
    } finally {
      setProjSubmitting(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!adminToken) return;
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    try {
      await deleteProject(id, adminToken);
      setConfirmDeleteId(null);
      await onRefreshProjects();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSetAdminToken(null);
        return;
      }
      setProjFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete project.',
      });
    }
  };

  const handleCreateSkill = async (event: FormEvent) => {
    event.preventDefault();
    if (!adminToken) return;
    setSkillFeedback(null);

    const profNum = Number(skillProficiency);
    if (!skillName.trim()) {
      setSkillFeedback({ type: 'error', text: 'Skill name is required.' });
      return;
    }
    if (!Number.isFinite(profNum) || profNum < 1 || profNum > 100) {
      setSkillFeedback({ type: 'error', text: 'Proficiency must be between 1 and 100.' });
      return;
    }
    if (!skillExperience.trim()) {
      setSkillFeedback({ type: 'error', text: 'Experience label is required (e.g. 2+ yrs).' });
      return;
    }

    setSkillSubmitting(true);
    try {
      await createSkill(
        {
          name: skillName.trim(),
          category: skillCategory,
          proficiency: Math.round(profNum),
          experience: skillExperience.trim(),
        },
        adminToken
      );
      setSkillName('');
      setSkillProficiency('85');
      setSkillExperience('');
      setSkillFeedback({ type: 'success', text: 'Skill added.' });
      await onRefreshSkills();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSetAdminToken(null);
        return;
      }
      setSkillFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save skill.',
      });
    } finally {
      setSkillSubmitting(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    if (!adminToken) return;
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    try {
      await deleteSkill(id, adminToken);
      setConfirmDeleteId(null);
      await onRefreshSkills();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSetAdminToken(null);
        return;
      }
      setSkillFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete skill.',
      });
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!adminToken) return;
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    try {
      await deleteAdminMessage(id, adminToken);
      setConfirmDeleteId(null);
      setMessages((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSetAdminToken(null);
        return;
      }
      setMessagesError(err instanceof Error ? err.message : 'Unable to delete message.');
    }
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!adminToken) return;
    setPwFeedback(null);

    if (newPw.length < 8) {
      setPwFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPw !== confirmNewPw) {
      setPwFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPwSubmitting(true);
    try {
      const res = await changeAdminPassword(currentPw, newPw, adminToken);
      onSetAdminToken(res.token);
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      setPwFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setPwFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update password.',
      });
    } finally {
      setPwSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-[#FAFAF9] p-5 shadow-xl sm:p-8 dark:border-zinc-800 dark:bg-[#121215]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 pb-4 dark:border-zinc-800/80">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-[#2563EB] dark:border-zinc-800 dark:bg-zinc-900 dark:text-[#60A5FA]">
                  {adminToken ? (
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h2
                    id="admin-modal-title"
                    className="font-display text-lg font-semibold text-zinc-950 sm:text-xl dark:text-zinc-50"
                  >
                    {adminToken
                      ? 'Portfolio Admin Workspace'
                      : status?.configured
                        ? 'Admin Sign In'
                        : 'Set Up Admin Password'}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {adminToken
                      ? 'Manage projects, technical skills, contact messages, and admin security.'
                      : status?.configured
                        ? 'Enter your password to manage portfolio content.'
                        : 'Claim owner access by creating your initial admin password.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {adminToken && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {statusLoading && !status && (
              <div className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Checking admin configuration...
              </div>
            )}

            {!adminToken && status && !status.configured && (
              <form onSubmit={handleSetup} className="mt-6 space-y-4">
                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="setup-password"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    New Admin Password (minimum 8 characters)
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="setup-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pr-11 pl-3.5 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-zinc-500 hover:text-zinc-800 cursor-pointer dark:text-zinc-400"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-confirm"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="setup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter your password"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    For permanent deployments, you can also set <code className="font-mono">ADMIN_PASSWORD</code> in Settings → Secrets.
                  </p>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer dark:bg-[#3B82F6]"
                  >
                    {authSubmitting ? 'Saving...' : 'Claim Admin Access'}
                  </button>
                </div>
              </form>
            )}

            {!adminToken && status && status.configured && (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Admin Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter your admin password"
                      className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pr-11 pl-3.5 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-zinc-500 hover:text-zinc-800 cursor-pointer dark:text-zinc-400"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#2563EB] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer sm:w-auto dark:bg-[#3B82F6]"
                  >
                    {authSubmitting ? 'Signing in...' : 'Sign In'}
                  </button>
                </div>
              </form>
            )}

            {adminToken && (
              <div className="mt-6">
                {authNotice && (
                  <div
                    role="status"
                    className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{authNotice}</span>
                  </div>
                )}

                <div
                  role="tablist"
                  aria-label="Admin sections"
                  className="flex flex-wrap gap-1 rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {(
                    [
                      { id: 'projects', label: `Projects (${projects.length})` },
                      { id: 'skills', label: `Skills (${skills.length})` },
                      { id: 'messages', label: 'Messages' },
                      { id: 'security', label: 'Password' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setConfirmDeleteId(null);
                      }}
                      className={`min-h-10 flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'projects' && (
                  <div className="mt-6 space-y-8">
                    <form
                      onSubmit={handleCreateProject}
                      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
                    >
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        Publish New Project
                      </h3>

                      {projFeedback && (
                        <div
                          role={projFeedback.type === 'error' ? 'alert' : 'status'}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                            projFeedback.type === 'error'
                              ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                          }`}
                        >
                          {projFeedback.type === 'error' ? (
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{projFeedback.text}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="adm-proj-title"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Project Title
                          </label>
                          <input
                            id="adm-proj-title"
                            type="text"
                            required
                            value={projTitle}
                            onChange={(e) => setProjTitle(e.target.value)}
                            placeholder="e.g. StudyNotes Portal"
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="adm-proj-cat"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Category
                          </label>
                          <select
                            id="adm-proj-cat"
                            value={projCategory}
                            onChange={(e) =>
                              setProjCategory(
                                e.target.value as 'Full Stack' | 'Frontend' | 'Backend'
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          >
                            <option value="Full Stack">Full Stack</option>
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="adm-proj-tech"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Tech Stack (comma-separated)
                          </label>
                          <input
                            id="adm-proj-tech"
                            type="text"
                            required
                            value={projTech}
                            onChange={(e) => setProjTech(e.target.value)}
                            placeholder="React, Node.js, MongoDB"
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="adm-proj-img"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Cover Image (Upload or URL)
                          </label>
                          <div className="mt-1 flex gap-2">
                            <input
                              id="adm-proj-img"
                              type="text"
                              value={projImageUrl}
                              onChange={(e) => setProjImageUrl(e.target.value)}
                              placeholder="https://... or upload"
                              className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                            />
                            <label className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800">
                              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{uploadingImage ? '...' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handleImageUpload}
                                disabled={uploadingImage}
                                className="sr-only"
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-proj-summary"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          One-Line Summary
                        </label>
                        <input
                          id="adm-proj-summary"
                          type="text"
                          required
                          value={projSummary}
                          onChange={(e) => setProjSummary(e.target.value)}
                          placeholder="Concise description of what this project delivers"
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-proj-desc"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Detailed Notes (Optional)
                        </label>
                        <textarea
                          id="adm-proj-desc"
                          rows={2}
                          value={projDesc}
                          onChange={(e) => setProjDesc(e.target.value)}
                          placeholder="Architecture, database modeling, and key features..."
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="adm-proj-github"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            GitHub URL (Optional)
                          </label>
                          <input
                            id="adm-proj-github"
                            type="url"
                            value={projGithub}
                            onChange={(e) => setProjGithub(e.target.value)}
                            placeholder="https://github.com/..."
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="adm-proj-live"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Live URL (Optional)
                          </label>
                          <input
                            id="adm-proj-live"
                            type="url"
                            value={projLive}
                            onChange={(e) => setProjLive(e.target.value)}
                            placeholder="https://..."
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={projSubmitting}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer dark:bg-[#3B82F6]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{projSubmitting ? 'Publishing...' : 'Publish Project'}</span>
                        </button>
                      </div>
                    </form>

                    <div>
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        Existing Projects
                      </h3>
                      <div className="mt-3 divide-y divide-zinc-200/80 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-zinc-900/60">
                        {projects.map((proj) => (
                          <div
                            key={proj._id}
                            className="flex items-center justify-between gap-4 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">
                                {proj.title}
                              </p>
                              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                                {proj.category} · {proj.techStack.join(', ')}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(proj._id)}
                              className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                                confirmDeleteId === proj._id
                                  ? 'bg-red-600 text-white hover:bg-red-700'
                                  : 'border border-zinc-200 text-zinc-600 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-red-400'
                              }`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{confirmDeleteId === proj._id ? 'Confirm' : 'Delete'}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'skills' && (
                  <div className="mt-6 space-y-8">
                    <form
                      onSubmit={handleCreateSkill}
                      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
                    >
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        Add Technical Skill
                      </h3>

                      {skillFeedback && (
                        <div
                          role={skillFeedback.type === 'error' ? 'alert' : 'status'}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                            skillFeedback.type === 'error'
                              ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                          }`}
                        >
                          <span>{skillFeedback.text}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                        <div>
                          <label
                            htmlFor="adm-skill-name"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Name
                          </label>
                          <input
                            id="adm-skill-name"
                            type="text"
                            required
                            value={skillName}
                            onChange={(e) => setSkillName(e.target.value)}
                            placeholder="Next.js"
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="adm-skill-cat"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Category
                          </label>
                          <select
                            id="adm-skill-cat"
                            value={skillCategory}
                            onChange={(e) =>
                              setSkillCategory(
                                e.target.value as 'Frontend' | 'Backend' | 'Database' | 'Tools'
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          >
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Database">Database</option>
                            <option value="Tools">Tools</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="adm-skill-prof"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Proficiency (%)
                          </label>
                          <input
                            id="adm-skill-prof"
                            type="number"
                            min={1}
                            max={100}
                            required
                            value={skillProficiency}
                            onChange={(e) => setSkillProficiency(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="adm-skill-exp"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Experience
                          </label>
                          <input
                            id="adm-skill-exp"
                            type="text"
                            required
                            value={skillExperience}
                            onChange={(e) => setSkillExperience(e.target.value)}
                            placeholder="2+ yrs"
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={skillSubmitting}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer dark:bg-[#3B82F6]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{skillSubmitting ? 'Adding...' : 'Add Skill'}</span>
                        </button>
                      </div>
                    </form>

                    <div className="divide-y divide-zinc-200/80 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-zinc-900/60">
                      {skills.map((skill) => (
                        <div
                          key={skill._id}
                          className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">
                              {skill.name}
                            </p>
                            <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                              {skill.category} · {skill.proficiency}% · {skill.experience}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(skill._id)}
                            className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                              confirmDeleteId === skill._id
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'border border-zinc-200 text-zinc-600 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-red-400'
                            }`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{confirmDeleteId === skill._id ? 'Confirm' : 'Delete'}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'messages' && (
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        Contact Form Inbox
                      </h3>
                      <button
                        type="button"
                        onClick={loadMessages}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Refresh</span>
                      </button>
                    </div>

                    {messagesError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                      >
                        {messagesError}
                      </div>
                    )}

                    {messagesLoading ? (
                      <div className="py-8 text-center text-xs text-zinc-500">
                        Loading messages...
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                        No contact messages submitted yet.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {messages.map((msg) => (
                          <article
                            key={msg._id}
                            className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                                  {msg.subject}
                                </h4>
                                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                                  <span>{msg.name}</span>
                                  <span aria-hidden="true">·</span>
                                  <a
                                    href={`mailto:${msg.email}`}
                                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                                  >
                                    <Mail className="h-3 w-3" aria-hidden="true" />
                                    <span>{msg.email}</span>
                                  </a>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {new Date(msg.createdAt).toLocaleDateString()}
                                  </span>
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleDeleteMessage(msg._id)}
                                className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                                  confirmDeleteId === msg._id
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'border border-zinc-200 text-zinc-600 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-red-400'
                                }`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{confirmDeleteId === msg._id ? 'Confirm' : 'Delete'}</span>
                              </button>
                            </div>
                            <p className="mt-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                              {msg.message}
                            </p>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="mt-6">
                    {status?.envOverride ? (
                      <div className="rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
                        Your admin password is currently controlled by the{' '}
                        <code className="font-mono text-xs">ADMIN_PASSWORD</code> environment
                        secret. Update it directly in Settings → Secrets to change it.
                      </div>
                    ) : (
                      <form
                        onSubmit={handleChangePassword}
                        className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
                      >
                        <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          Change Admin Password
                        </h3>

                        {pwFeedback && (
                          <div
                            role={pwFeedback.type === 'error' ? 'alert' : 'status'}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              pwFeedback.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                            }`}
                          >
                            {pwFeedback.text}
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor="pw-current"
                            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                          >
                            Current Password
                          </label>
                          <input
                            id="pw-current"
                            type="password"
                            required
                            value={currentPw}
                            onChange={(e) => setCurrentPw(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="pw-new"
                              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                            >
                              New Password (min 8 characters)
                            </label>
                            <input
                              id="pw-new"
                              type="password"
                              required
                              minLength={8}
                              value={newPw}
                              onChange={(e) => setNewPw(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="pw-confirm"
                              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                            >
                              Confirm New Password
                            </label>
                            <input
                              id="pw-confirm"
                              type="password"
                              required
                              minLength={8}
                              value={confirmNewPw}
                              onChange={(e) => setConfirmNewPw(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3 py-2 text-sm text-zinc-950 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={pwSubmitting}
                            className="min-h-10 rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer dark:bg-[#3B82F6]"
                          >
                            {pwSubmitting ? 'Updating...' : 'Update Password'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
