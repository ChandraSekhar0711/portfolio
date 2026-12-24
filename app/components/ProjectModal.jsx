"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Github, ExternalLink } from "lucide-react";
import { modalBackdrop, modalPanel } from "@/app/lib/motion";
import Button from "./Button";
import ImageCarousel from "./ImageCarousel";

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

      // Restore focus without letting the browser jump the page back to
      // the card that opened the modal.
      previousFocus.current?.focus?.({ preventScroll: true });

      // Lock the current page position while the modal is being removed.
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
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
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
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl bg-card border border-border shadow-[var(--shadow-elevated)] focus:outline-none"
          >
            <button
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-10 w-9 h-9 flex items-center justify-center rounded-lg bg-bg/90 border border-border text-text hover:text-accent hover:border-border-strong transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            {project.images?.length > 0 && (
              <ImageCarousel
                key={project.slug}
                images={project.images}
                alt={`${project.title} screenshot`}
              />
            )}

            <div className="p-6 sm:p-8">
              {project.status && (
                <p className="font-mono text-xs text-accent mb-1.5 tabular-nums">
                  {project.status}
                </p>
              )}
              <h2 id="project-modal-title" className="font-display text-2xl font-semibold tracking-tight text-text mb-1.5">
                {project.title}
              </h2>
              <p className="text-sm text-text-secondary mb-5 leading-relaxed">
                {project.tagline}
              </p>

              <div className="flex flex-wrap gap-3 mb-6">
                {project.demo && (
                  <Button href={project.demo} variant="primary" icon={ExternalLink} size="md">
                    Live Demo
                  </Button>
                )}
                {project.github && (
                  <Button href={project.github} variant="outline" icon={Github} size="md">
                    GitHub
                  </Button>
                )}
              </div>

              <div className="flex flex-col gap-5 border-t border-border pt-5">
                {SECTIONS.map(
                  (section) =>
                    project[section.key] && (
                      <div key={section.key}>
                        <h3 className="text-sm font-medium text-text mb-1.5">
                          {section.label}
                        </h3>
                        <p className="text-text-secondary text-sm leading-relaxed">
                          {project[section.key]}
                        </p>
                      </div>
                    )
                )}

                {project.features?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-text mb-2">
                      Key features
                    </h3>
                    <ul className="flex flex-col gap-1.5">
                      {project.features.map((feature) => (
                        <li key={feature} className="text-sm text-text-secondary flex gap-2.5">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.stack?.length > 0 && (
                  <div className="border-t border-border pt-4">
                    <h3 className="text-xs font-medium text-text-muted mb-1.5">
                      Tech stack
                    </h3>
                    <p className="font-mono text-xs leading-relaxed text-text-secondary">
                      {project.stack.join(" · ")}
                    </p>
                  </div>
                )}

                {project.contribution && (
                  <div className="border-t border-border pt-4">
                    <h3 className="text-xs font-medium text-text-muted mb-1.5">
                      My contribution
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
