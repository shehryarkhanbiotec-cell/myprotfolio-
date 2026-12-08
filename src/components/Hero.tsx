import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Github, Linkedin, Mail, Moon, Sun, Code2 } from 'lucide-react';
import { PROFILE } from '../data/profile';

interface HeroProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

export default function Hero({ theme, onToggleTheme }: HeroProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      className="border-b border-zinc-200/80 py-10 sm:py-16 lg:py-20 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="text-xs font-medium text-zinc-600 sm:text-sm dark:text-zinc-400">
                {PROFILE.role} <span aria-hidden="true" className="mx-1.5">·</span> {PROFILE.location}
              </p>

              <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-zinc-950 sm:mt-4 dark:text-zinc-50">
                {PROFILE.headline}
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 sm:mt-5 sm:text-lg dark:text-zinc-400">
                {PROFILE.subheadline}
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-5 border-t border-zinc-200/80 pt-6 sm:mt-8 sm:gap-6 dark:border-zinc-800/80">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <a
                  href="#projects"
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap shrink-0 sm:flex-initial sm:px-5 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#contact"
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap shrink-0 sm:flex-initial sm:px-5 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  Contact Me
                </a>

                <div
                  role="group"
                  aria-label="Theme mode"
                  className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTheme('light')}
                    aria-pressed={theme === 'light'}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === 'light'
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-zinc-800 text-zinc-50 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 py-1 transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
                >
                  <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 py-1 transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
                >
                  <Linkedin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex min-h-10 min-w-0 items-center gap-2 py-1 transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{PROFILE.email}</span>
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
          >
            <div className="relative aspect-4/5 max-h-[480px] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 sm:max-h-[540px] lg:aspect-auto lg:h-full dark:border-zinc-800 dark:bg-zinc-900">
              {!imageError ? (
                <img
                  src={PROFILE.heroImage}
                  alt={`Portrait of ${PROFILE.name}, ${PROFILE.role}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-100 to-zinc-200 p-8 text-center dark:from-zinc-900 dark:to-zinc-800">
                  <Code2 className="h-10 w-10 text-[#2563EB] dark:text-[#3B82F6]" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {PROFILE.name}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{PROFILE.role}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-5 border-t border-zinc-200/80 pt-7 sm:mt-12 sm:grid-cols-4 sm:gap-6 sm:pt-8 dark:border-zinc-800/80">
          {PROFILE.metrics.map((metric) => (
            <div key={metric.label} className="space-y-1">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {metric.label}
              </p>
              <p className="font-mono text-sm font-medium tabular-nums text-zinc-950 sm:text-lg dark:text-zinc-50">
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
