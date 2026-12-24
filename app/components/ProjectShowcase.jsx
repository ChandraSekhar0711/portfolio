"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Github, ImageOff } from "lucide-react";
import { useState } from "react";

const spring = {
  type: "spring",
  stiffness: 300,
  damping: 32,
  mass: 0.75,
};

function ProjectStackItem({
  project,
  index,
  currentIndex,
  onSelect,
  onNext,
  onPrevious,
}) {
  const relative = index - currentIndex;
  const isActive = relative === 0;
  const isVisible = Math.abs(relative) <= 2;

  const positions = {
    "-2": { y: -365, x: 12, width: "92%", scale: 0.91 },
    "-1": { y: -285, x: 6, width: "96%", scale: 0.95 },
    "0": { y: -175, x: 0, width: "100%", scale: 1 },
    "1": { y: 175, x: 6, width: "96%", scale: 0.95 },
    "2": { y: 245, x: 12, width: "92%", scale: 0.91 },
  };

  const position = positions[String(relative)] || positions["0"];

  return (
    <motion.button
      type="button"
      onClick={() => {
        if (!isActive) onSelect(index);
      }}
      className={[
        "absolute top-1/2 text-left rounded-xl border bg-card transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        isActive
          ? "h-[400px] border-accent shadow-[var(--shadow-elevated)] cursor-grab active:cursor-grabbing"
          : "h-[112px] border-border shadow-[var(--shadow-card)] hover:border-border-strong cursor-pointer",
        !isVisible ? "pointer-events-none" : "",
      ].join(" ")}
      style={{
        left: "50%",
        width: position.width,
        marginLeft: "-" + parseFloat(position.width) / 2 + "%",
        zIndex: 20 - Math.abs(relative),
        transformOrigin: "center center",
      }}
      animate={{
        x: position.x,
        y: position.y,
        scale: position.scale,
        opacity: isVisible ? (isActive ? 1 : 0.82) : 0,
      }}
      transition={spring}
      drag={isActive ? "y" : false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      whileDrag={isActive ? { scale: 0.99 } : undefined}
      onDragEnd={
        isActive
          ? (_, info) => {
              const shouldSwitch =
                Math.abs(info.offset.y) > 90 ||
                Math.abs(info.velocity.y) > 500;

              if (!shouldSwitch) return;
              if (info.offset.y < 0) {
                onNext();
              } else {
                onPrevious();
              }
            }
          : undefined
      }
    >
      {isActive ? (
        <div className="flex h-full flex-col overflow-hidden p-4 sm:p-5">
          <div className="relative aspect-[16/8.5] w-full overflow-hidden rounded-lg border border-border bg-bg-secondary">
            {project.images?.[0] ? (
              <Image
                src={project.images[0]}
                alt={project.title}
                fill
                sizes="(min-width: 1280px) 45vw, 50vw"
                className="object-cover"
                priority={index === 0}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1.5 text-text-secondary">
                <ImageOff className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs">No preview available</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-3">
            <p className="font-mono text-[11px] font-medium text-accent tabular-nums">
              {project.status || "Project"}
            </p>
            <span className="font-mono text-xs font-medium text-text-secondary tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <div className="mt-1 min-w-0 shrink-0">
            <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-text">
              {project.title}
            </h3>
            <p className="mt-1 text-xs leading-5 text-text-secondary line-clamp-2">
              {project.tagline}
            </p>
          </div>

          {project.stack?.length > 0 && (
            <p className="mt-auto pt-3 border-t border-border font-mono text-[11px] text-text-secondary truncate">
              {project.stack.slice(0, 5).join(" · ")}
            </p>
          )}
        </div>
      ) : (
        <div className="flex h-full items-center gap-4 px-4 sm:px-5">
          <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-border bg-bg-secondary flex items-center justify-center">
            {project.images?.[0] ? (
              <Image
                src={project.images[0]}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
            ) : (
              <ImageOff className="h-4 w-4 text-text-secondary" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] text-text-secondary tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-text">
              {project.title}
            </h3>
          </div>

          {project.status && (
            <span className="hidden xl:inline shrink-0 font-mono text-[11px] text-text-secondary">
              {project.status}
            </span>
          )}
        </div>
      )}
    </motion.button>
  );
}

function ProjectDetails({ project, index, total }) {
  return (
    <motion.div
      key={project.slug || project.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="h-full min-h-0 overflow-y-auto pr-1 [scrollbar-width:thin] overscroll-contain"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {project.status && (
            <p className="mb-1.5 font-mono text-[11px] font-medium text-accent tabular-nums">
              {project.status}
            </p>
          )}
          <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] text-text">
            {project.title}
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
            {project.tagline}
          </p>
        </div>

        <span className="shrink-0 font-mono text-xs text-text-secondary tabular-nums pt-1">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      {(project.demo || project.github) && (
        <div className="mt-5 flex shrink-0 flex-wrap gap-2.5">
          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.985] whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Live Demo
            </a>
          )}

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-medium text-text transition-colors hover:border-text/30 hover:bg-bg-secondary whitespace-nowrap"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              Source Code
            </a>
          )}
        </div>
      )}

      <div className="my-5 border-t border-border" />

      <div className="space-y-5">
        {(project.overview || project.description) && (
          <section>
            <h4 className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
              Overview
            </h4>
            <p className="text-sm leading-[1.68] text-text-secondary">
              {project.overview || project.description}
            </p>
          </section>
        )}

        {project.features?.length > 0 && (
          <section>
            <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
              Key Features
            </h4>
            <ul className="space-y-1.5">
              {project.features.map((feature) => (
                <li
                  key={feature}
                  className="flex gap-2.5 text-sm leading-relaxed text-text-secondary"
                >
                  <span
                    className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.problem && (
          <section>
            <h4 className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
              Problem
            </h4>
            <p className="text-sm leading-[1.68] text-text-secondary">
              {project.problem}
            </p>
          </section>
        )}

        {project.solution && (
          <section>
            <h4 className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
              Solution
            </h4>
            <p className="text-sm leading-[1.68] text-text-secondary">
              {project.solution}
            </p>
          </section>
        )}
      </div>

      <div className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
        {project.stack?.length > 0 && (
          <div>
            <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-medium px-2.5 py-1 rounded-full bg-bg-secondary border border-border text-text-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <h4 className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
            Contribution
          </h4>
          <p className="text-sm leading-relaxed text-text-secondary">
            {project.contribution ||
              "Designed and developed the project end to end."}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function ProjectShowcase({ projects }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!projects?.length) return null;

  const safeIndex = Math.min(activeIndex, projects.length - 1);
  const activeProject = projects[safeIndex];

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % projects.length);
  };

  return (
    <div className="hidden lg:block pt-4">
      <div className="grid h-[640px] grid-cols-[minmax(0,1.02fr)_minmax(420px,0.98fr)] gap-8">
        <div className="relative h-[640px] min-h-0">
          <div className="relative h-[600px] w-full overflow-visible">
            {projects.map((project, index) => (
              <ProjectStackItem
                key={project.slug || project.id}
                project={project}
                index={index}
                currentIndex={safeIndex}
                onSelect={setActiveIndex}
                onNext={showNext}
                onPrevious={() =>
                  setActiveIndex(
                    (current) =>
                      (current - 1 + projects.length) % projects.length
                  )
                }
              />
            ))}
          </div>

          <p className="mt-2 text-center font-mono text-xs text-text-secondary">
            {projects.length > 1
              ? "Drag active card or click any entry"
              : "Selected project preview"}
          </p>
        </div>

        <div className="h-[640px] min-h-0 overflow-hidden rounded-xl border border-border bg-card p-7 shadow-[var(--shadow-card)] sm:p-8">
          <AnimatePresence mode="wait">
            <ProjectDetails
              key={activeProject.slug || activeProject.id}
              project={activeProject}
              index={safeIndex}
              total={projects.length}
            />
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
