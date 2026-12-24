"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Github, ExternalLink } from "lucide-react";
import { modalBackdrop, modalPanel } from "@/app/lib/motion";
import Button from "./Button";
import ImageCarousel from "./ImageCarousel";
import Tag from "./Tag";

const SECTIONS = [
  { key: "overview", label: "Overview" },
  { key: "problem", label: "Problem" },
  { key: "solution", label: "Solution" },
];

const ProjectModal = ({ project, onClose }) => {
  const panelRef = useRef(null);
  const previousFocus = useRef(null);

  useEffect(() => {
    if (!project) return undefined;

    previousFocus.current = document.activeElement;
    const scrollY = window.scrollY;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocus.current?.focus?.({ preventScroll: true });
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: scrollY, behavior: "instant" });
      });
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="backdrop"
          variants={modalBackdrop}
          initial="hidden"
          animate="show"
          exit="exit"
          className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
        >
          <motion.div
            key="panel"
            variants={modalPanel}
            initial="hidden"
            animate="show"
            exit="exit"
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl bg-card border border-border-strong shadow-[var(--shadow-elevated)] focus:outline-none"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-10 w-9 h-9 flex items-center justify-center rounded-lg bg-card/95 border border-border-strong text-text hover:text-accent hover:border-accent transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            {project.images?.length > 0 && (
              <ImageCarousel
                key={project.slug || project.id}
                images={project.images}
                alt={`${project.title} screenshot`}
              />
            )}

            <div className="p-6 sm:p-8">
              {project.status && (
                <p className="font-mono text-[11px] font-medium text-accent mb-1.5 tabular-nums">
                  {project.status}
                </p>
              )}
              <h2
                id="project-modal-title"
                className="font-display text-2xl font-semibold tracking-[-0.025em] text-text mb-1.5"
              >
                {project.title}
              </h2>
              <p className="text-sm text-text-secondary mb-5 leading-relaxed">
                {project.tagline}
              </p>

              {(project.demo || project.github) && (
                <div className="flex flex-wrap gap-3 mb-6">
                  {project.demo && (
                    <Button
                      href={project.demo}
                      variant="primary"
                      icon={ExternalLink}
                      size="md"
                    >
                      Live Demo
                    </Button>
                  )}
                  {project.github && (
                    <Button
                      href={project.github}
                      variant="outline"
                      icon={Github}
                      size="md"
                    >
                      Source Code
                    </Button>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-5 border-t border-border pt-5">
                {SECTIONS.map(
                  (section) =>
                    project[section.key] && (
                      <div key={section.key}>
                        <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary mb-1.5">
                          {section.label}
                        </h3>
                        <p className="text-text-secondary text-sm leading-[1.68]">
                          {project[section.key]}
                        </p>
                      </div>
                    )
                )}

                {project.features?.length > 0 && (
                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary mb-2">
                      Key Features
                    </h3>
                    <ul className="flex flex-col gap-1.5">
                      {project.features.map((feature) => (
                        <li
                          key={feature}
                          className="text-sm text-text-secondary flex gap-2.5 leading-relaxed"
                        >
                          <span
                            className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.stack?.length > 0 && (
                  <div className="border-t border-border pt-4">
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary mb-2.5">
                      Tech Stack
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <Tag key={tech} className="text-[10.5px] px-2 py-0.5">
                          {tech}
                        </Tag>
                      ))}
                    </div>
                  </div>
                )}

                {project.contribution && (
                  <div className="border-t border-border pt-4">
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary mb-1.5">
                      Contribution
                    </h3>
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {project.contribution}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
