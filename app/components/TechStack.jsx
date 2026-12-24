"use client";

import * as motion from "motion/react-client";
import { fadeUp, stagger, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";

const TechStack = () => {
  const { techEcosystem } = usePortfolio();

  return (
    <SectionWrapper id="tech-ecosystem" className="bg-bg-secondary/35">
      <SectionHeading
        index="04"
        eyebrow="Architecture"
        title="How the stack connects."
        subtitle="From browser interface and REST APIs through data storage, cloud hosting, and deployment automation."
      />

      <motion.div
        variants={stagger(0.05)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="overflow-hidden rounded-xl border border-border bg-card grid sm:grid-cols-2 lg:grid-cols-6 divide-y sm:divide-y-0 lg:divide-x divide-border"
      >
        {techEcosystem.map((layer, index) => (
          <motion.div
            key={layer.id || layer.layer}
            variants={fadeUp}
            className="flex flex-col justify-between gap-4 p-5 sm:border-b sm:border-border lg:border-b-0"
          >
            <div>
              <p className="font-mono text-[11px] tabular-nums text-text-muted">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-accent">
                {layer.layer}
              </h3>
            </div>
            <ul className="space-y-1.5 text-sm text-text-secondary">
              {(layer.items || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>
    </SectionWrapper>
  );
};

export default TechStack;
