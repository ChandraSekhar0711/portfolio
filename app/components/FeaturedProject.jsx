"use client";

import Image from "next/image";
import * as motion from "motion/react-client";
import { CheckCircle2, Circle, Clock, Github, ExternalLink, ImageOff } from "lucide-react";
import { fadeUp, scaleIn, stagger, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import Button from "./Button";

const STATUS_ICON = {
  done: <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />,
  "in-progress": <Clock className="w-4 h-4 text-warning" aria-hidden="true" />,
  planned: <Circle className="w-4 h-4 text-text-muted" aria-hidden="true" />,
};

const STATUS_LABEL = {
  done: "Done",
  "in-progress": "In Progress",
  planned: "Planned",
};

const FeaturedProject = () => {
  const { featuredProject } = usePortfolio();
  if (!featuredProject) return null;
  const project = {
    ...featuredProject,
    images: Array.isArray(featuredProject.images) ? featuredProject.images : [],
    stack: Array.isArray(featuredProject.stack) ? featuredProject.stack : [],
    statusSteps: Array.isArray(featuredProject.statusSteps) ? featuredProject.statusSteps : [],
  };

  return (
    <SectionWrapper id="featured-project" bordered>
      <SectionHeading
        index="05"
        eyebrow="Featured Case Study"
        title={project.title}
        subtitle={project.description}
      />

      <motion.div
        variants={stagger(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-start"
      >
        <motion.div variants={scaleIn}>
          {project.images.length === 0 && (
            <div className="rounded-xl border border-border bg-card aspect-video flex flex-col items-center justify-center gap-2 text-text-muted">
              <ImageOff className="w-7 h-7" aria-hidden="true" />
              <p className="text-sm">Screenshots coming soon</p>
            </div>
          )}

          {project.images.length === 1 && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="relative aspect-video">
                <Image
                  src={project.images[0]}
                  alt={`${project.title} screenshot`}
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          )}

          {project.images.length > 1 && (
            <div className="grid grid-cols-2 gap-3">
              {project.images.map((src, i) => (
                <div
                  key={src}
                  className={`relative rounded-xl overflow-hidden border border-border bg-card ${
                    i === 0 ? "col-span-2 aspect-video" : "aspect-[16/10]"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`${project.title} screenshot ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div variants={fadeUp} className="flex flex-col gap-6">
          {project.status && (
            <p className="font-mono text-xs text-accent tabular-nums">
              Status · {project.status}
            </p>
          )}

          <p className="text-[15px] text-text-secondary leading-relaxed">
            {project.overview}
          </p>

          {project.stack.length > 0 && (
            <div className="border-t border-border pt-4">
              <p className="text-xs font-medium text-text-muted mb-1.5">Stack</p>
              <p className="font-mono text-xs leading-relaxed text-text-secondary">
                {project.stack.join(" · ")}
              </p>
            </div>
          )}

          {project.statusSteps.length > 0 && (
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-medium text-text mb-3">Build progress</h3>
              <ul className="divide-y divide-border border-t border-border">
                {project.statusSteps.map((step) => (
                  <li
                    key={step.label}
                    className="flex items-center gap-2.5 py-2.5 text-sm text-text-secondary"
                  >
                    {STATUS_ICON[step.state]}
                    <span>{step.label}</span>
                    <span className="font-mono text-xs text-text-muted ml-auto tabular-nums">
                      {STATUS_LABEL[step.state]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <Button href={project.github} variant="outline" icon={Github}>
              GitHub
            </Button>
            <Button href={project.demo} variant="primary" icon={ExternalLink}>
              Live Demo
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </SectionWrapper>
  );
};

export default FeaturedProject;
