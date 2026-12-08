import { Github, Linkedin, Lock, Mail, Moon, ShieldCheck, Sun } from 'lucide-react';
import { PROFILE, downloadPortfolioCv } from '../data/profile';

interface FooterProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export default function Footer({
  theme,
  onToggleTheme,
  isAdmin,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            {PROFILE.name}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            © {new Date().getFullYear()} {PROFILE.name}. {PROFILE.role}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <a href="#about" className="py-1 hover:text-zinc-950 dark:hover:text-zinc-100">
            About
          </a>
          <a href="#skills" className="py-1 hover:text-zinc-950 dark:hover:text-zinc-100">
            Skills
          </a>
          <a href="#projects" className="py-1 hover:text-zinc-950 dark:hover:text-zinc-100">
            Projects
          </a>
          <a href="#contact" className="py-1 hover:text-zinc-950 dark:hover:text-zinc-100">
            Contact
          </a>
          <button
            type="button"
            onClick={downloadPortfolioCv}
            className="py-1 hover:text-zinc-950 cursor-pointer dark:hover:text-zinc-100"
          >
            CV
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1 py-1 text-zinc-700 hover:text-[#2563EB] cursor-pointer dark:text-zinc-300 dark:hover:text-[#60A5FA]"
          >
            {isAdmin ? (
              <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isAdmin ? 'Admin Panel' : 'Admin'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:text-zinc-950 sm:h-10 sm:w-10 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:text-zinc-950 sm:h-10 sm:w-10 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            aria-label="Email Shehryar Khan"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:text-zinc-950 sm:h-10 sm:w-10 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => onToggleTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:text-zinc-950 cursor-pointer sm:h-10 sm:w-10 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
