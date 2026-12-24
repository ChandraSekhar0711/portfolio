"use client";

import * as motion from "motion/react-client";
import { fadeUp, stagger, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";

const Skills = () => {
  const { skillGroups } = usePortfolio();

  return (
    <SectionWrapper id="skills">
      <SectionHeading
        index="03"
        eyebrow="Capabilities"
        title="Technical toolbox."
        subtitle="Grouped by engineering discipline rather than arbitrary percentages."
      />

      <motion.div
        variants={stagger(0.06)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-border"
      >
        {skillGroups.map((group, index) => (
          <motion.div
            key={group.id || group.category}
            variants={fadeUp}
            className="flex flex-col border-b border-border py-8 sm:pr-8 lg:px-6 lg:first:pl-0"
          >
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-text">
                {group.category}
              </h3>
              <span className="font-mono text-xs tabular-nums text-text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <p className="text-sm leading-7 text-text-secondary">
              {(group.skills || []).join(" · ")}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </SectionWrapper>
  );
};

export default Skills;
