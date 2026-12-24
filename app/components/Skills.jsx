"use client";

import * as motion from "motion/react-client";
import { Code2, Server, Database, Cloud, Wrench } from "lucide-react";
import { fadeUp, stagger, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import Card from "./Card";

const ICONS = { Code2, Server, Database, Cloud, Wrench };

const Skills = () => {
  const { skillGroups } = usePortfolio();
  return (
    <SectionWrapper id="skills">
      <SectionHeading
        eyebrow="Toolbox"
        title="Skills"
        subtitle="Grouped by where I use them, not ranked by arbitrary percentages."
      />

      <motion.div
        variants={stagger(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
      >
        {skillGroups.map((group) => {
          const Icon = ICONS[group.icon] || Code2;
          const skills = Array.isArray(group.skills) ? group.skills : [];
          return (
            <motion.div key={group.id || group.category} variants={fadeUp} className="h-full">
              <Card className="p-5 h-full">
                <div className="flex items-center gap-3 mb-3.5">
                  <span className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-accent" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-semibold text-text">
                    {group.category}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-bg-secondary border border-border text-text-secondary"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </SectionWrapper>
  );
};

export default Skills;
