"use client";

import Image from "next/image";
import { Github, ExternalLink, ArrowUpRight, ImageOff } from "lucide-react";
import Tag from "./Tag";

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
      className="group relative flex flex-col rounded-xl border border-border bg-card overflow-hidden cursor-pointer transition-[border-color,box-shadow] duration-200 ease-[var(--ease-editorial)] hover:border-border-strong hover:shadow-[var(--shadow-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      <div className="relative aspect-video bg-bg-secondary border-b border-border flex items-center justify-center overflow-hidden">
        {project.images?.[0] ? (
          <Image
            src={project.images[0]}
            alt={project.title}
            fill
            sizes="(min-width: 768px) 50vw, 95vw"
            className="object-cover transition-transform duration-300 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-text-secondary">
            <ImageOff className="w-6 h-6" aria-hidden="true" />
            <span className="text-xs">No preview</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {project.status && (
              <p className="font-mono text-[11px] font-medium text-accent tabular-nums mb-1">
                {project.status}
              </p>
            )}
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-text leading-snug">
              {project.title}
            </h3>
          </div>
          <ArrowUpRight
            className="w-4 h-4 mt-1 text-text-secondary shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            aria-hidden="true"
          />
        </div>

        <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
          {project.tagline}
        </p>

        {project.stack?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {project.stack.slice(0, 4).map((tech) => (
              <Tag key={tech} className="text-[10.5px] px-2 py-0.5">
                {tech}
              </Tag>
            ))}
          </div>
        )}

        {(project.github || project.demo) && (
          <div className="mt-auto flex items-center gap-5 pt-3 border-t border-border">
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
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
