"use client";

import * as motion from "motion/react-client";
import { fadeUp, stagger, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";

const Experience = () => {
  const { experience } = usePortfolio();

  return (
    <SectionWrapper id="experience" className="bg-bg-secondary/35">
      <SectionHeading
        index="02"
        eyebrow="Experience"
        title="Career timeline and production ownership."
        subtitle="Where I have built software, supported releases, and owned reliability."
      />

      <motion.div
        variants={stagger(0.1)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="divide-y divide-border border-y border-border"
      >
        {experience.map((job, idx) => (
          <motion.article
            key={job.id || job.company || idx}
            variants={fadeUp}
            className="grid gap-6 py-10 lg:grid-cols-[240px_1fr] lg:gap-12"
          >
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-medium tabular-nums text-text">
                {job.duration}
              </p>
              <p className="text-sm text-text-muted">
                {[job.location, job.type].filter(Boolean).join(" · ")}
              </p>
              {job.durationShort && (
                <p className="text-xs font-medium text-accent tabular-nums">
                  {job.durationShort}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <div className="mb-5">
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-text">
                  {job.role}
                </h3>
                <p className="mt-1 text-base font-medium text-accent">
                  {job.company}
                </p>
              </div>

              {Array.isArray(job.bullets) && job.bullets.length > 0 && (
                <ul className="space-y-2.5 text-sm sm:text-[15px] text-text-secondary leading-relaxed max-w-[70ch]">
                  {job.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.62em] h-1 w-1 shrink-0 rounded-full bg-text-muted"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {Array.isArray(job.stack) && job.stack.length > 0 && (
                <p className="mt-6 pt-4 border-t border-border text-xs font-mono text-text-muted leading-relaxed">
                  {job.stack.join(" · ")}
                </p>
              )}
            </div>
          </motion.article>
        ))}
      </motion.div>
    </SectionWrapper>
  );
};

export default Experience;
