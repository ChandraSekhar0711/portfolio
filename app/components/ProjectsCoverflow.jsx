"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
} from "motion/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  UtensilsCrossed,
} from "lucide-react";

const COVERFLOW_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 28,
  mass: 0.9,
};

function getSignedOffset(index, activeIndex, total) {
  if (total <= 1) return 0;
  let raw = index - activeIndex;
  if (total === 2) return raw;
  const half = total / 2;
  if (raw > half) raw -= total;
  if (raw < -half) raw += total;
  return raw;
}

function getCardPose(offset, spacing) {
  const abs = Math.abs(offset);
  if (abs === 0) {
    return {
      x: 0,
      z: 0,
      rotateY: 0,
      scale: 1,
      opacity: 1,
      zIndex: 30,
    };
  }
  if (abs === 1) {
    return {
      x: offset * spacing,
      z: -110,
      rotateY: offset > 0 ? -28 : 28,
      scale: 0.84,
      opacity: 0.78,
      zIndex: 20,
    };
  }
  if (abs === 2) {
    return {
      x: offset * spacing * 0.88,
      z: -210,
      rotateY: offset > 0 ? -38 : 38,
      scale: 0.7,
      opacity: 0.44,
      zIndex: 10,
    };
  }
  return {
    x: Math.sign(offset) * spacing * 2.1,
    z: -280,
    rotateY: offset > 0 ? -42 : 42,
    scale: 0.6,
    opacity: 0,
    zIndex: 1,
  };
}

function CoverflowItem({
  project,
  offset,
  spacing,
  dragX,
  didDragRef,
  onFocus,
  onOpen,
}) {
  const isActive = offset === 0;
  const isVisible = Math.abs(offset) <= 2;
  const pose = getCardPose(offset, spacing);

  // Subtle live drag parallax on every card while swiping
  const dragShiftX = useTransform(dragX, [-260, 0, 260], [-72, 0, 72]);
  const dragTiltY = useTransform(dragX, [-260, 0, 260], [-10, 0, 10]);

  const handleCardClick = () => {
    if (didDragRef.current) return;
    if (isActive) {
      onOpen(project);
    } else {
      onFocus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isActive) {
        onOpen(project);
      } else {
        onFocus();
      }
    }
  };

  return (
    <motion.div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[350px] md:w-[390px] lg:w-[420px]"
      style={{
        zIndex: pose.zIndex,
        transformStyle: "preserve-3d",
        pointerEvents: isVisible ? "auto" : "none",
      }}
      initial={false}
      animate={{
        x: pose.x,
        z: pose.z,
        rotateY: pose.rotateY,
        scale: pose.scale,
        opacity: pose.opacity,
      }}
      transition={COVERFLOW_SPRING}
    >
      <motion.div
        style={{
          x: dragShiftX,
          rotateY: dragTiltY,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          role="button"
          tabIndex={isVisible ? 0 : -1}
          aria-haspopup={isActive ? "dialog" : undefined}
          aria-label={
            isActive
              ? `Open details for ${project.title}`
              : `Focus project ${project.title}`
          }
          onClick={handleCardClick}
          onKeyDown={handleKeyDown}
          className={`group relative flex flex-col rounded-2xl border bg-card overflow-hidden select-none cursor-pointer transition-[border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
            isActive
              ? "border-accent/50 shadow-glow"
              : "border-border shadow-card hover:border-accent/35"
          }`}
        >
          <div className="relative aspect-video bg-bg-secondary flex items-center justify-center overflow-hidden border-b border-border/60">
            {project.images?.[0] ? (
              <Image
                src={project.images[0]}
                alt={project.title}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 420px, (min-width: 640px) 390px, 280px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <UtensilsCrossed
                className="w-10 h-10 text-accent/40"
                aria-hidden="true"
              />
            )}

            {project.status && (
              <span className="absolute top-3 right-3 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-bg/90 backdrop-blur border border-border text-text-secondary">
                {project.status}
              </span>
            )}
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <h3 className="text-lg font-semibold text-text leading-snug">
                {project.title}
              </h3>
              <ArrowUpRight
                className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                  isActive
                    ? "text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    : "text-text-muted"
                }`}
                aria-hidden="true"
              />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-4 min-h-[2.6rem]">
              {project.tagline}
            </p>

            {Array.isArray(project.stack) && project.stack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="text-xs px-2.5 py-1 rounded-full bg-bg-secondary border border-border text-text-secondary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-4">
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent transition-colors"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    Code
                  </a>
                )}
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    Live
                  </a>
                )}
              </div>

              {isActive && (
                <span className="text-xs font-medium text-accent">
                  View details
                </span>
              )}
            </div>
          </div>

          {!isActive && (
            <div
              className="pointer-events-none absolute inset-0 bg-bg/18 transition-opacity duration-300"
              aria-hidden="true"
            />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

const ProjectsCoverflow = ({ projects = [], onOpen }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [spacing, setSpacing] = useState(290);
  const stageRef = useRef(null);
  const dragX = useMotionValue(0);
  const pointerStartX = useRef(null);
  const isPointerDown = useRef(false);
  const didDragRef = useRef(false);

  const total = projects.length;
  const safeActive = total > 0 ? Math.min(activeIndex, total - 1) : 0;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;

    const updateSpacing = (width) => {
      if (width < 520) {
        setSpacing(Math.max(150, width * 0.42));
      } else if (width < 840) {
        setSpacing(Math.min(260, width * 0.36));
      } else {
        setSpacing(Math.min(315, width * 0.3));
      }
    };

    updateSpacing(el.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width;
      if (width) updateSpacing(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!total) return null;

  const goTo = (nextIndex) => {
    if (total <= 1) return;
    setActiveIndex(((nextIndex % total) + total) % total);
  };

  const goPrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePointerDown = (event) => {
    if (total <= 1) return;
    if (event.target.closest("a, button")) return;
    isPointerDown.current = true;
    didDragRef.current = false;
    pointerStartX.current = event.clientX;
  };

  const handlePointerMove = (event) => {
    if (!isPointerDown.current || pointerStartX.current === null) return;
    const delta = event.clientX - pointerStartX.current;
    if (Math.abs(delta) > 6) {
      didDragRef.current = true;
    }
    const clamped = Math.max(-260, Math.min(260, delta));
    dragX.set(clamped);
  };

  const finishDrag = (event) => {
    if (!isPointerDown.current) return;
    isPointerDown.current = false;
    const delta =
      pointerStartX.current !== null ? event.clientX - pointerStartX.current : 0;
    pointerStartX.current = null;

    if (delta < -55) {
      goNext();
    } else if (delta > 55) {
      goPrev();
    }

    animate(dragX, 0, COVERFLOW_SPRING);

    if (didDragRef.current) {
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 80);
    }
  };

  const handleKeyDown = (event) => {
    if (total <= 1) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  return (
    <div
      className="relative w-full focus-visible:outline-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects coverflow carousel"
      tabIndex={total > 1 ? 0 : -1}
      onKeyDown={handleKeyDown}
    >
      {/* Subtle violet ambient spotlight behind the active coverflow card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-72 sm:w-[440px] rounded-full bg-accent/12 blur-3xl"
      />

      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
        className="relative mx-auto h-[520px] sm:h-[560px] w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
        style={{ perspective: "1200px" }}
      >
        {projects.map((project, index) => (
          <CoverflowItem
            key={project.slug || project.id || index}
            project={project}
            offset={getSignedOffset(index, safeActive, total)}
            spacing={spacing}
            dragX={dragX}
            didDragRef={didDragRef}
            onFocus={() => goTo(index)}
            onOpen={onOpen}
          />
        ))}
      </div>

      {/* Controls */}
      {total > 1 && (
        <div className="mt-4 flex flex-col items-center gap-3">
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous project"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card text-text-secondary shadow-card transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Choose project">
              {projects.map((project, i) => {
                const active = i === safeActive;
                return (
                  <button
                    key={project.slug || project.id || i}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${project.title}`}
                    onClick={() => goTo(i)}
                    className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? "w-7 bg-accent"
                        : "w-2 bg-border hover:bg-text-muted"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next project"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card text-text-secondary shadow-card transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs text-text-muted tabular-nums">
            <span className="font-mono text-text-secondary">
              {String(safeActive + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>Drag, use arrow keys, or click a side card</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default ProjectsCoverflow;
