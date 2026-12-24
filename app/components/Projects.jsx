"use client";

import { useState } from "react";
import * as motion from "motion/react-client";
import { fadeUp, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import ProjectsCoverflow from "./ProjectsCoverflow";
import ProjectModal from "./ProjectModal";

const Projects = () => {
  const { projects } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <SectionWrapper id="projects" className="bg-bg-secondary/40">
      <SectionHeading
        eyebrow="My Portfolio"
        title="Projects"
        subtitle="A closer look at what I'm building. Swipe, use arrows, or click the active card for the full story."
      />

      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <ProjectsCoverflow projects={projects} onOpen={setSelectedProject} />
      </motion.div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </SectionWrapper>
  );
};

export default Projects;
