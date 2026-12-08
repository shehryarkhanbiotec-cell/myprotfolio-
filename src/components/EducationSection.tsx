import { motion } from 'motion/react';
import { EDUCATION } from '../data/profile';

export default function EducationSection() {
  return (
    <section
      id="education"
      className="border-b border-zinc-200/80 py-14 sm:py-20 lg:py-24 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              03. Education
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Academic foundation in computer science and applied software engineering.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-zinc-200/80 border-y border-zinc-200/80 dark:divide-zinc-800/80 dark:border-zinc-800/80">
              {EDUCATION.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.25, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-4">
                    <p className="font-mono text-xs font-medium tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                      {item.period}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {item.institution} <span aria-hidden="true">·</span> {item.location}
                    </p>
                  </div>

                  <div className="sm:col-span-8">
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                      {item.degree}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.highlights}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
