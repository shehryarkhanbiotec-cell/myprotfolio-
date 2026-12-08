import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Github, Linkedin, Mail, Phone, Send } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ApiError, submitContactMessage } from '../services/api';

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validateClient = (): boolean => {
    const errors: FormErrors = {};
    if (name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (subject.trim().length < 3) {
      errors.subject = 'Please enter a subject (at least 3 characters).';
    }
    if (message.trim().length < 10) {
      errors.message = 'Please write a message of at least 10 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    if (!validateClient()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccessMessage(response.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setFieldErrors({});
    } catch (err) {
      if (err instanceof ApiError && err.errors && err.errors.length > 0) {
        const mapped: FormErrors = {};
        for (const item of err.errors) {
          if (item.path === 'name') mapped.name = item.msg;
          if (item.path === 'email') mapped.email = item.msg;
          if (item.path === 'subject') mapped.subject = item.msg;
          if (item.path === 'message') mapped.message = item.msg;
        }
        setFieldErrors(mapped);
        setServerError(err.message);
      } else {
        setServerError(err instanceof Error ? err.message : 'Unable to send your message.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-b border-zinc-200/80 py-14 sm:py-20 lg:py-24 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              05. Get in Touch
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Available for full-stack software engineering roles, freelance web applications, and
              technical collaborations.
            </p>

            <div className="mt-8 divide-y divide-zinc-200/80 border-y border-zinc-200/80 dark:divide-zinc-800/80 dark:border-zinc-800/80">
              <a
                href={`mailto:${PROFILE.email}`}
                className="flex items-center justify-between gap-3 py-4 text-sm text-zinc-800 transition-colors hover:text-[#2563EB] dark:text-zinc-200 dark:hover:text-[#60A5FA]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                  <span className="truncate">{PROFILE.email}</span>
                </span>
                <span className="shrink-0 text-xs text-zinc-400">Email</span>
              </a>

              <a
                href={`tel:${PROFILE.phone}`}
                className="flex items-center justify-between py-4 text-sm text-zinc-800 transition-colors hover:text-[#2563EB] dark:text-zinc-200 dark:hover:text-[#60A5FA]"
              >
                <span className="inline-flex items-center gap-3 font-mono tabular-nums">
                  <Phone className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  <span>{PROFILE.phone}</span>
                </span>
                <span className="text-xs text-zinc-400">Phone</span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-4 text-sm text-zinc-800 transition-colors hover:text-[#2563EB] dark:text-zinc-200 dark:hover:text-[#60A5FA]"
              >
                <span className="inline-flex items-center gap-3">
                  <Github className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  <span>GitHub Profile</span>
                </span>
                <span className="text-xs text-zinc-400">External</span>
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-4 text-sm text-zinc-800 transition-colors hover:text-[#2563EB] dark:text-zinc-200 dark:hover:text-[#60A5FA]"
              >
                <span className="inline-flex items-center gap-3">
                  <Linkedin className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  <span>LinkedIn Profile</span>
                </span>
                <span className="text-xs text-zinc-400">External</span>
              </a>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              {successMessage && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{successMessage}</span>
                </div>
              )}

              {serverError && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Alex Morgan"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{fieldErrors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email)
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@company.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{fieldErrors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (fieldErrors.subject)
                      setFieldErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  placeholder="Full Stack Developer opportunity or project inquiry"
                  aria-invalid={Boolean(fieldErrors.subject)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {fieldErrors.subject && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.subject}</span>
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message)
                      setFieldErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Share project scope, timeline, or role details..."
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-[#FAFAF9] px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#2563EB] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {fieldErrors.message && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.message}</span>
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Validated on client and server.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer sm:w-auto dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
