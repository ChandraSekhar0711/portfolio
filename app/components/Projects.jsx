"use client";

import { useState } from "react";
import * as motion from "motion/react-client";
import { fadeUp, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import ProjectShowcase from "./ProjectShowcase";

const Projects = () => {
  const { projects } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <SectionWrapper id="projects" bordered className="bg-bg-secondary/35">
      <SectionHeading
        index="06"
        eyebrow="Selected Work"
        title="Projects"
        subtitle="A curated archive of full-stack applications and product builds."
      />

      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <ProjectShowcase projects={projects} />
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:hidden">
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            onOpen={setSelectedProject}
          />
        ))}
      </div>

      <div className="lg:hidden">
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </SectionWrapper>
  );
};

export default Projects;
