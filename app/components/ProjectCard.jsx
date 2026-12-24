"use client";

import Image from "next/image";
import { Github, ExternalLink, ArrowUpRight, ImageOff } from "lucide-react";

const ProjectCard = ({ project, onOpen }) => {
  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen(project);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      onClick={() => onOpen(project)}
      onKeyDown={handleKeyDown}
      className="group relative rounded-xl border border-border bg-card overflow-hidden cursor-pointer transition-colors duration-200 hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      <div className="relative aspect-video bg-bg-secondary border-b border-border flex items-center justify-center overflow-hidden">
        {project.images?.[0] ? (
          <Image
            src={project.images[0]}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-text-muted">
            <ImageOff className="w-6 h-6" aria-hidden="true" />
            <span className="text-xs">No preview</span>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {project.status && (
              <p className="font-mono text-xs text-accent tabular-nums mb-1">
                {project.status}
              </p>
            )}
            <h3 className="font-display text-lg font-semibold tracking-tight text-text">
              {project.title}
            </h3>
          </div>
          <ArrowUpRight
            className="w-4 h-4 mt-1 text-text-muted shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            aria-hidden="true"
          />
        </div>

        <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
          {project.tagline}
        </p>

        {project.stack?.length > 0 && (
          <p className="font-mono text-xs text-text-muted leading-relaxed">
            {project.stack.slice(0, 4).join(" · ")}
          </p>
        )}

        <div className="flex items-center gap-5 pt-2 border-t border-border">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-accent transition-colors"
            >
              <Github className="w-3.5 h-3.5" aria-hidden="true" />
              Code
            </a>
          )}
          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-accent transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Live
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
