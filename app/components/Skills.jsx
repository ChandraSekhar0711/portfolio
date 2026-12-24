"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Code2, Server, Database, Cloud, Wrench } from "lucide-react";
import { fadeUp, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";

const ICONS = { Code2, Server, Database, Cloud, Wrench };

// Balanced sculptural composition & per-card depth/parallax presets
const CARD_LAYOUTS = [
  {
    gridClass: "lg:col-span-7",
    parallax: [18, -22],
    restElevation: "lg:translate-y-0",
    shadowClass:
      "shadow-[0_18px_42px_-20px_rgba(0,0,0,0.22),0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[0_26px_54px_-22px_rgba(0,0,0,0.85),0_2px_8px_rgba(0,0,0,0.45)]",
  },
  {
    gridClass: "lg:col-span-5 lg:mt-10",
    parallax: [34, -30],
    restElevation: "lg:translate-y-0",
    shadowClass:
      "shadow-[0_14px_34px_-18px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.05)] dark:shadow-[0_22px_46px_-20px_rgba(0,0,0,0.8),0_2px_8px_rgba(0,0,0,0.42)]",
  },
  {
    gridClass: "lg:col-span-5 lg:-mt-2",
    parallax: [26, -24],
    restElevation: "lg:translate-y-0",
    shadowClass:
      "shadow-[0_16px_38px_-18px_rgba(0,0,0,0.2),0_2px_6px_rgba(0,0,0,0.05)] dark:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.82),0_2px_8px_rgba(0,0,0,0.44)]",
  },
  {
    gridClass: "lg:col-span-7 lg:mt-5",
    parallax: [14, -28],
    restElevation: "lg:translate-y-0",
    shadowClass:
      "shadow-[0_20px_46px_-20px_rgba(0,0,0,0.22),0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[0_28px_58px_-22px_rgba(0,0,0,0.88),0_2px_8px_rgba(0,0,0,0.46)]",
  },
];

function SkillCard3D({
  group,
  index,
  scrollYProgress,
  canTilt,
  enableParallax,
  prefersReducedMotion,
}) {
  const cardRef = useRef(null);
  const Icon = ICONS[group.icon] || Code2;
  const skills = Array.isArray(group.skills) ? group.skills : [];
  const layout = CARD_LAYOUTS[index % CARD_LAYOUTS.length];

  // Scroll-linked parallax (zero re-renders; active on desktop staggered layout)
  const rawParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    enableParallax && !prefersReducedMotion ? layout.parallax : [0, 0]
  );
  const parallaxY = useSpring(rawParallaxY, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Pointer-driven 3D tilt (zero React state updates during mousemove)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const hoverScale = useMotionValue(1);
  const spotOpacity = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springConfig = { stiffness: 210, damping: 24, mass: 0.65 };
  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [7, -7]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-7, 7]),
    springConfig
  );
  const scale = useSpring(hoverScale, { stiffness: 260, damping: 26 });
  const smoothSpotOpacity = useSpring(spotOpacity, {
    stiffness: 200,
    damping: 28,
  });

  const spotlightBackground = useMotionTemplate`radial-gradient(280px circle at ${spotX}% ${spotY}%, rgba(124, 58, 237, 0.14), transparent 72%)`;

  const handlePointerMove = (event) => {
    if (!canTilt || prefersReducedMotion || !cardRef.current) return;
    if (event.pointerType === "touch") return;

    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;

    pointerX.set(Math.max(-0.5, Math.min(0.5, normX)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, normY)));
    spotX.set(((event.clientX - rect.left) / rect.width) * 100);
    spotY.set(((event.clientY - rect.top) / rect.height) * 100);
    hoverScale.set(1.018);
    spotOpacity.set(1);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    hoverScale.set(1);
    spotOpacity.set(0);
  };

  const interactive3D = canTilt && !prefersReducedMotion;

  return (
    <motion.div
      style={{ y: parallaxY }}
      className={`${layout.gridClass} ${layout.restElevation} will-change-transform`}
    >
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="h-full [perspective:1200px]"
      >
        <motion.article
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={
            interactive3D
              ? {
                  rotateX,
                  rotateY,
                  scale,
                  transformStyle: "preserve-3d",
                }
              : undefined
          }
          className={`group relative h-full rounded-2xl bg-card border border-border p-5 sm:p-6 transition-[border-color,box-shadow] duration-300 hover:border-accent/45 hover:shadow-glow ${layout.shadowClass} will-change-transform`}
        >
          {/* Ambient pointer-tracking purple sheen (hover only, zero neon wash) */}
          {interactive3D && (
            <motion.div
              aria-hidden="true"
              style={{
                background: spotlightBackground,
                opacity: smoothSpotOpacity,
              }}
              className="pointer-events-none absolute inset-0 rounded-2xl"
            />
          )}

          {/* Subtle top edge accent highlight on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-accent/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* Card header elevated on Z-axis */}
          <div
            style={
              interactive3D
                ? { transform: "translateZ(20px)" }
                : undefined
            }
            className="relative flex items-center justify-between gap-3 mb-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:border-accent/40 group-hover:bg-accent/15">
                <Icon className="w-4 h-4 text-accent" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold text-text truncate">
                {group.category}
              </h3>
            </div>
            <span className="text-[11px] font-medium text-text-muted tabular-nums shrink-0">
              {skills.length}
            </span>
          </div>

          {/* Skill badges floating slightly higher in 3D space */}
          <div
            style={
              interactive3D
                ? { transform: "translateZ(30px)" }
                : undefined
            }
            className="relative flex flex-wrap gap-2"
          >
            {skills.map((skill) => (
              <span
                key={skill}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-bg-secondary dark:bg-card-elevated border border-border text-text-secondary shadow-[0_4px_10px_-6px_rgba(0,0,0,0.22)] dark:shadow-[0_6px_14px_-6px_rgba(0,0,0,0.65)] transition-[border-color,color] duration-200 group-hover:border-border/90 group-hover:text-text"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.article>
      </motion.div>
    </motion.div>
  );
}

const Skills = () => {
  const { skillGroups } = usePortfolio();
  const stageRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const desktopMq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setCanTilt(hoverMq.matches);
      setIsDesktop(desktopMq.matches);
    };
    update();
    if (hoverMq.addEventListener) {
      hoverMq.addEventListener("change", update);
      desktopMq.addEventListener("change", update);
      return () => {
        hoverMq.removeEventListener("change", update);
        desktopMq.removeEventListener("change", update);
      };
    }
    hoverMq.addListener(update);
    desktopMq.addListener(update);
    return () => {
      hoverMq.removeListener(update);
      desktopMq.removeListener(update);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const ambientY = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop && !prefersReducedMotion ? [-36, 36] : [0, 0]
  );

  return (
    <SectionWrapper id="skills" className="relative overflow-x-clip">
      <div ref={stageRef} className="relative isolate">
        {/* Restrained ambient purple depth pool behind the floating panels */}
        <motion.div
          aria-hidden="true"
          style={{ y: ambientY }}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[340px] sm:w-[760px] sm:h-[420px] rounded-full bg-accent/[0.055] dark:bg-accent/[0.08] blur-[100px] -z-10"
        />

        <SectionHeading
          eyebrow="Toolbox"
          title="Skills"
          subtitle="Grouped by where I use them, not ranked by arbitrary percentages."
        />

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-7 pb-6">
          {skillGroups.map((group, index) => (
            <SkillCard3D
              key={group.id || group.category}
              group={group}
              index={index}
              scrollYProgress={scrollYProgress}
              canTilt={canTilt}
              enableParallax={isDesktop}
              prefersReducedMotion={Boolean(prefersReducedMotion)}
            />
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Skills;
