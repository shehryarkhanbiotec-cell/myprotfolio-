import { motion } from 'motion/react';
import { Download } from 'lucide-react';
import { PROFILE, downloadPortfolioCv } from '../data/profile';

export default function AboutSection() {
  const details = [
    { label: 'Full Name', value: PROFILE.name },
    { label: "Father's Name", value: PROFILE.fatherName },
    { label: 'Primary Role', value: PROFILE.role },
    { label: 'Phone', value: PROFILE.phone, href: `tel:${PROFILE.phone}` },
    { label: 'Email', value: PROFILE.email, href: `mailto:${PROFILE.email}` },
  ];

  return (
    <section
      id="about"
      className="border-b border-zinc-200/80 py-14 sm:py-20 lg:py-24 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              01. About Me
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Personal profile and direct contact details.
            </p>

            <dl className="mt-6 divide-y divide-zinc-200/80 border-y border-zinc-200/80 sm:mt-8 dark:divide-zinc-800/80 dark:border-zinc-800/80">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1 py-3.5 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <dt className="shrink-0 text-zinc-500 dark:text-zinc-400">{item.label}</dt>
                  <dd className="break-all font-medium text-zinc-950 tabular-nums sm:text-right dark:text-zinc-100">
                    {item.href ? (
                      <a
                        href={item.href}
                        className="transition-colors hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div className="space-y-5">
              <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                Bridging thoughtful interfaces with dependable backend engineering.
              </h3>
              {PROFILE.aboutParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <button
                type="button"
                onClick={downloadPortfolioCv}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-100 cursor-pointer whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Curriculum Vitae</span>
              </button>
              <a
                href="#contact"
                className="text-sm font-medium text-[#2563EB] hover:underline hover:underline-offset-4 dark:text-[#60A5FA]"
              >
                Start a conversation
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
