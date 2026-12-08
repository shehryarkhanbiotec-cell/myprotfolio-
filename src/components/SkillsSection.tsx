import { useState } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, Settings2 } from 'lucide-react';
import type { Skill } from '../services/api';

const CATEGORIES = ['All', 'Frontend', 'Backend', 'Database', 'Tools'] as const;

interface SkillsSectionProps {
  skills: Skill[];
  loading: boolean;
  error: string | null;
  onRetry: () => Promise<void>;
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export default function SkillsSection({
  skills,
  loading,
  error,
  onRetry,
  isAdmin,
  onOpenAdmin,
}: SkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const visibleSkills =
    activeCategory === 'All'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  return (
    <section
      id="skills"
      className="border-b border-zinc-200/80 py-14 sm:py-20 lg:py-24 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              02. Technical Skills
            </h2>
            <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
              Technologies and engineering practices served dynamically from the backend catalog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="flex w-full flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 sm:w-auto dark:border-zinc-800 dark:bg-zinc-900"
            >
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-10 flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer sm:min-h-9 sm:flex-initial ${
                      isSelected
                        ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 whitespace-nowrap shrink-0 cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manage Skills</span>
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/60"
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

        {!loading && !error && visibleSkills.length === 0 && (
          <div className="mt-10 rounded-xl border border-zinc-200 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            No skills listed in this category yet.
          </div>
        )}

        {!loading && !error && visibleSkills.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleSkills.map((skill, index) => (
              <motion.div
                key={skill._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(index * 0.03, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-xl border border-zinc-200/90 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {skill.name}
                  </h3>
                  <span className="font-mono text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                    {skill.proficiency}%
                  </span>
                </div>

                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {skill.category} <span aria-hidden="true" className="mx-1">·</span>{' '}
                  {skill.experience}
                </p>

                <div
                  aria-hidden="true"
                  className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
                >
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: skill.proficiency / 100 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full w-full rounded-full bg-[#2563EB] dark:bg-[#3B82F6]"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
