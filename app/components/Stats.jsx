"use client";

import * as motion from "motion/react-client";
import { fadeUp, stagger, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";

const Stats = () => {
  const { profile: personal } = usePortfolio();
  const STATS = [
    {
      value: `${personal.yearsExperience}+ Years`,
      label: "Software Engineering Experience",
    },
    {
      value: "React & Next.js",
      label: "Primary Frontend Stack",
    },
    {
      value: "Full-Stack",
      label: "APIs, Python & Production Systems",
    },
    {
      value: "AWS Certified",
      label: "Solutions Architect – Associate",
    },
  ];

  return (
    <section
      aria-label="Key highlights"
      className="w-full border-y border-border bg-bg-secondary/50"
    >
      <motion.div
        variants={stagger(0.06)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="mx-auto max-w-6xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border px-5 sm:px-8 lg:px-12"
      >
        {STATS.map((stat) => (
          <motion.div
            key={stat.label}
            variants={fadeUp}
            className="py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0 odd:pr-4 even:pl-4"
          >
            <p className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-text tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};

export default Stats;
