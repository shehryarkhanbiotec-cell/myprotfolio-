import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  FolderGit2,
  Github,
  Layers,
  RefreshCw,
  Settings2,
  X,
} from 'lucide-react';
import type { Project } from '../services/api';

const PROJECT_CATEGORIES = ['All', 'Full Stack', 'Frontend', 'Backend'] as const;

function safeHref(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

interface ProjectImageProps {
  src?: string;
  title: string;
  className?: string;
}

function ProjectVisual({ src, title, className = '' }: ProjectImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-100 via-zinc-50 to-zinc-200 p-6 text-center dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 ${className}`}
      >
        <Layers className="h-7 w-7 text-[#2563EB] dark:text-[#3B82F6]" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} application preview`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${className}`}
    />
  );
}

interface ProjectsSectionProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
  onRetry: () => Promise<void>;
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export default function ProjectsSection({
  projects,
  loading,
  error,
  onRetry,
  isAdmin,
  onOpenAdmin,
}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof PROJECT_CATEGORIES)[number]>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <section
      id="projects"
      className="border-b border-zinc-200/80 py-14 sm:py-20 lg:py-24 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              04. Selected Projects
            </h2>
            <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
              Full-stack web applications and systems stored in the portfolio API. Click any card
              for architecture details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex w-full flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 sm:w-auto dark:border-zinc-800 dark:bg-zinc-900"
            >
              {PROJECT_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-10 flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-9 sm:flex-initial ${
                      isSelected
                        ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-10 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manage Projects</span>
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/60"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50/70 p-6 sm:flex-row sm:items-center dark:border-red-900/50 dark:bg-red-950/30">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer dark:border-red-800 dark:bg-zinc-900 dark:text-red-300"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && visibleProjects.length === 0 && (
          <div className="mt-10 rounded-2xl border border-zinc-200 p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            No projects found in this category yet.
          </div>
        )}

        {!loading && !error && visibleProjects.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => (
              <motion.article
                key={project._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="flex flex-1 flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <div className="aspect-4/3 w-full overflow-hidden border-b border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                    <ProjectVisual src={project.imageUrl} title={project.title} />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                        {project.category} <span aria-hidden="true" className="mx-1">·</span>{' '}
                        {project.year}
                      </p>

                      <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-[#2563EB] dark:text-zinc-50 dark:group-hover:text-[#60A5FA]">
                        {project.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
                      <p className="font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {project.techStack.join(' · ')}
                      </p>
                    </div>
                  </div>
                </button>

                <div className="flex items-center justify-between border-t border-zinc-200/80 px-6 py-3.5 text-xs font-medium dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="text-zinc-900 hover:text-[#2563EB] cursor-pointer dark:text-zinc-100 dark:hover:text-[#60A5FA]"
                  >
                    View Case Study
                  </button>

                  <div className="flex items-center gap-4 text-zinc-600 dark:text-zinc-400">
                    {safeHref(project.githubUrl) && (
                      <a
                        href={safeHref(project.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                        className="inline-flex items-center gap-1 hover:text-zinc-950 dark:hover:text-zinc-50"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Code</span>
                      </a>
                    )}
                    {safeHref(project.liveUrl) && (
                      <a
                        href={safeHref(project.liveUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live preview`}
                        className="inline-flex items-center gap-1 hover:text-zinc-950 dark:hover:text-zinc-50"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-[#FAFAF9] shadow-xl dark:border-zinc-800 dark:bg-[#121215]"
            >
              <div className="relative aspect-16/9 w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                <ProjectVisual src={selectedProject.imageUrl} title={selectedProject.title} />
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-zinc-900 shadow-sm transition-colors hover:bg-white cursor-pointer dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                  {selectedProject.category} <span aria-hidden="true" className="mx-1">·</span>{' '}
                  {selectedProject.year}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-2 font-display text-2xl font-semibold text-zinc-950 dark:text-zinc-50"
                >
                  {selectedProject.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {selectedProject.description}
                </p>

                <div className="mt-6 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Technology Stack
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-zinc-900 dark:text-zinc-200">
                    {selectedProject.techStack.join(' · ')}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {safeHref(selectedProject.liveUrl) && (
                    <a
                      href={safeHref(selectedProject.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] dark:bg-[#3B82F6]"
                    >
                      <span>Open Live Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {safeHref(selectedProject.githubUrl) && (
                    <a
                      href={safeHref(selectedProject.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Source Code</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
