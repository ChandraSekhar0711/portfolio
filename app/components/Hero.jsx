"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Github, Linkedin, Code2, ArrowRight, Download } from "lucide-react";
import { usePortfolio } from "@/app/context/PortfolioContext";
import Button from "./Button";
import Tooltip from "./Tooltip";

// Single transparent-background portrait asset (easy to replace later).
const HERO_PORTRAIT_SRC = "/hero-portrait-cutout.png";

const Hero = () => {
  const { profile: personal } = usePortfolio();
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  const downloadUrl = personal.resumeUrl?.startsWith("/api/files/")
    ? `${personal.resumeUrl}${personal.resumeUrl.includes("?") ? "&" : "?"}download=1`
    : personal.resumeUrl || "/Thogiri_ChandraSekharRao.pdf";

  const nameParts = String(personal.name || "Chandra Sekhar")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstWord = (nameParts[0] || "CHANDRA").toUpperCase();
  const secondWord = (nameParts[1] || "SEKHAR").toUpperCase();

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

  // Scroll-driven reveal progress scoped strictly to the Hero section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Smooth the raw scroll slightly without lagging behind the user's wheel
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.25,
    restDelta: 0.001,
  });

  // Optional restrained pointer-based 3D depth (fine pointers only, decoupled from scroll)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPtrX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothPtrY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });

  const interactive3D = canTilt && !prefersReducedMotion;

  const ptrRotateX = useTransform(smoothPtrY, [-0.5, 0.5], [3, -3]);
  const ptrRotateY = useTransform(smoothPtrX, [-0.5, 0.5], [-4, 4]);
  const ptrShiftX = useTransform(smoothPtrX, [-0.5, 0.5], [-10, 10]);
  const ptrShiftY = useTransform(smoothPtrY, [-0.5, 0.5], [-6, 6]);
  const bgPtrX = useTransform(smoothPtrX, [-0.5, 0.5], [14, -14]);
  const bgPtrY = useTransform(smoothPtrY, [-0.5, 0.5], [10, -10]);

  // --- Editorial intro typography transforms ---
  // Top giant word (behind portrait): drifts upward and fades cleanly
  const topWordY = useTransform(smoothProgress, [0, 0.56], ["0%", "-38%"]);
  const topWordOpacity = useTransform(smoothProgress, [0, 0.14, 0.5], [1, 0.95, 0]);
  const topWordScale = useTransform(smoothProgress, [0, 0.56], [1, 1.06]);

  // Bottom giant word (in front of portrait torso): drifts downward and fades cleanly
  const bottomWordY = useTransform(smoothProgress, [0, 0.48], ["0%", "42%"]);
  const bottomWordOpacity = useTransform(smoothProgress, [0, 0.12, 0.44], [1, 0.92, 0]);
  const bottomWordScale = useTransform(smoothProgress, [0, 0.48], [1, 1.05]);

  // Minimal scroll prompt cue
  const cueOpacity = useTransform(smoothProgress, [0, 0.12], [0.8, 0]);

  // --- Core Portrait Scroll Animation ---
  // Same portrait starts dead-center over the oversized typography, then transitions
  // smoothly downward and right into the full right-column anchor with zero overlap.
  const desktopPortraitY = useTransform(
    smoothProgress,
    [0, 0.74, 1],
    ["0vh", "2vh", "2vh"]
  );
  const desktopPortraitX = useTransform(
    smoothProgress,
    [0, 0.74, 1],
    ["0vw", "22vw", "22vw"]
  );
  const desktopPortraitScale = useTransform(
    smoothProgress,
    [0, 0.74, 1],
    [1, 0.94, 0.92]
  );

  // Mobile/Tablet: keep horizontally centered, settle softly lower behind text
  const mobilePortraitY = useTransform(
    smoothProgress,
    [0, 0.78, 1],
    ["0vh", "12vh", "14vh"]
  );
  const mobilePortraitScale = useTransform(
    smoothProgress,
    [0, 0.78, 1],
    [1, 0.62, 0.6]
  );
  const mobilePortraitOpacity = useTransform(
    smoothProgress,
    [0, 0.4, 0.84],
    [1, 0.78, 0.16]
  );

  // --- Main Hero Content Revealed Underneath ---
  const heroContentOpacity = useTransform(smoothProgress, [0.22, 0.64], [0, 1]);
  const heroContentY = useTransform(smoothProgress, [0.22, 0.66], [40, 0]);
  const heroContentScale = useTransform(smoothProgress, [0.22, 0.66], [0.97, 1]);

  // Ambient purple halo tracks gently behind the portrait into the right column
  const desktopAuraX = useTransform(smoothProgress, [0, 0.74, 1], ["0vw", "20vw", "21vw"]);
  const auraY = useTransform(smoothProgress, [0, 1], ["0vh", "6vh"]);
  const auraScale = useTransform(smoothProgress, [0, 0.75, 1], [1, 1.08, 1.04]);

  const handlePointerMove = (event) => {
    if (!interactive3D || !sectionRef.current) return;
    if (event.pointerType === "touch") return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(Math.max(-0.5, Math.min(0.5, nx)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const renderIntroContent = (widthClass = "max-w-xl lg:max-w-[48%] xl:max-w-xl") => (
    <div className={`flex flex-col gap-5 sm:gap-6 ${widthClass}`}>
      <div className="inline-flex w-max items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-text-secondary">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        {personal.availability}
      </div>

      <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.08] text-text">
        Frontend Engineer building scalable, reliable and{" "}
        <span className="text-gradient">user-focused web experiences.</span>
      </h1>

      <p className="max-w-lg text-text-secondary text-base sm:text-lg leading-relaxed">
        Software engineer with around {personal.yearsExperience} years of experience building modern
        web applications and production systems using React.js, JavaScript, Next.js, Node.js, Python
        and AWS.
      </p>

      <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
        <Button href="#projects" variant="primary" size="lg" icon={ArrowRight}>
          View Projects
        </Button>
        <Button href={downloadUrl} download variant="outline" size="lg" icon={Download}>
          Download Resume
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
        <Button href="#contact" variant="ghost" size="sm" className="px-0 hover:bg-transparent hover:text-accent">
          Contact Me
        </Button>

        <span className="hidden sm:inline-block h-4 w-px bg-border" aria-hidden="true" />

        <div className="flex items-center gap-3">
          <Tooltip label="GitHub">
            <a
              href={personal.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card/60 text-text-secondary hover:text-accent hover:border-accent transition-colors"
            >
              <Github className="w-4 h-4" aria-hidden="true" />
            </a>
          </Tooltip>
          <Tooltip label="LinkedIn">
            <a
              href={personal.links.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card/60 text-text-secondary hover:text-accent hover:border-accent transition-colors"
            >
              <Linkedin className="w-4 h-4" aria-hidden="true" />
            </a>
          </Tooltip>
          <Tooltip label="LeetCode">
            <a
              href={personal.links.leetcode}
              target="_blank"
              rel="noreferrer"
              aria-label="LeetCode profile"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-border bg-card/60 text-text-secondary hover:text-accent hover:border-accent transition-colors"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
            </a>
          </Tooltip>
        </div>
      </div>
    </div>
  );

  // Reduced-motion fallback: static clean two-column Hero with the single large portrait on the right
  if (prefersReducedMotion) {
    return (
      <section
        id="top"
        ref={sectionRef}
        className="relative isolate min-h-screen flex items-center px-[6%] sm:px-[10%] pt-28 pb-16 overflow-x-clip"
      >
        <div className="hero-glow absolute inset-0 -z-20" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[6%] top-1/2 -translate-y-1/2 -z-10 h-[360px] w-[360px] lg:h-[520px] lg:w-[520px] rounded-full bg-accent/[0.11] dark:bg-accent/[0.18] blur-[110px]"
        />
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center">
          {renderIntroContent("max-w-xl")}
          <div className="relative mx-auto lg:ml-auto lg:mr-0 w-[280px] sm:w-[340px] lg:w-[440px] aspect-[896/1200]">
            <Image
              src={HERO_PORTRAIT_SRC}
              alt={personal.name || "Chandra Sekhar Rao portrait"}
              fill
              priority
              sizes="(min-width: 1024px) 440px, (min-width: 640px) 340px, 280px"
              className="object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_26px_46px_rgba(0,0,0,0.72)]"
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate h-[160vh] sm:h-[175vh] lg:h-[185vh]"
    >
      {/* Sticky full-screen cinematic stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* Existing subtle base hero glow */}
        <div className="hero-glow absolute inset-0 -z-30" aria-hidden="true" />

        {/* Subtle low-contrast architectural grid */}
        <motion.div
          aria-hidden="true"
          style={interactive3D ? { x: bgPtrX, y: bgPtrY } : undefined}
          className="pointer-events-none absolute inset-0 -z-20 opacity-[0.22] dark:opacity-[0.18] [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_46%,black_10%,transparent_80%)]"
        />

        {/* Restrained ambient purple depth halo following the portrait into the right column */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-10"
        >
          <motion.div
            style={{
              x: isDesktop ? desktopAuraX : interactive3D ? bgPtrX : 0,
              y: auraY,
              scale: auraScale,
            }}
            className="h-[360px] w-[360px] sm:h-[500px] sm:w-[500px] lg:h-[600px] lg:w-[600px] rounded-full bg-accent/[0.11] dark:bg-accent/[0.18] blur-[110px]"
          />
        </div>

        {/* LAYER 1: Revealed Left-Column Introduction (portrait occupies the right column) */}
        <motion.div
          style={{
            opacity: heroContentOpacity,
            y: heroContentY,
            scale: heroContentScale,
          }}
          className="relative z-10 w-full px-[6%] sm:px-[10%] pt-16 sm:pt-20 pb-8 will-change-transform"
        >
          <div className="max-w-6xl mx-auto w-full">
            {renderIntroContent()}
          </div>
        </motion.div>

        {/* LAYER 2: Oversized Editorial Name – TOP line (sits BEHIND the portrait) */}
        <motion.div
          aria-hidden="true"
          style={{
            y: topWordY,
            opacity: topWordOpacity,
            scale: topWordScale,
          }}
          className="pointer-events-none absolute inset-x-0 top-[21vh] sm:top-[18vh] lg:top-[14vh] z-20 flex justify-center overflow-hidden will-change-transform"
        >
          <span className="font-extrabold uppercase tracking-[-0.04em] leading-[0.82] text-text whitespace-nowrap select-none text-[clamp(4.4rem,17.5vw,16.5rem)]">
            {firstWord}
          </span>
        </motion.div>

        {/* LAYER 3: Single Cutout Portrait – centered over intro, slides into large right-column anchor */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-30">
          <motion.div
            style={{
              y: isDesktop ? desktopPortraitY : mobilePortraitY,
              x: isDesktop ? desktopPortraitX : "0vw",
              scale: isDesktop ? desktopPortraitScale : mobilePortraitScale,
              opacity: isDesktop ? 1 : mobilePortraitOpacity,
            }}
            className="h-[66vh] sm:h-[75vh] lg:h-[82vh] aspect-[896/1200] origin-bottom will-change-transform [perspective:1200px]"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={
                interactive3D
                  ? {
                      rotateX: ptrRotateX,
                      rotateY: ptrRotateY,
                      x: ptrShiftX,
                      y: ptrShiftY,
                      transformStyle: "preserve-3d",
                    }
                  : undefined
              }
              className="relative h-full w-full will-change-transform"
            >
              <Image
                src={HERO_PORTRAIT_SRC}
                alt={personal.name || "Chandra Sekhar Rao portrait"}
                fill
                priority
                sizes="(min-width: 1024px) 620px, (min-width: 640px) 490px, 390px"
                className="object-contain object-bottom select-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_26px_46px_rgba(0,0,0,0.72)]"
                draggable={false}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* LAYER 4: Oversized Editorial Name – BOTTOM line (sits IN FRONT of lower torso) */}
        <motion.div
          aria-hidden="true"
          style={{
            y: bottomWordY,
            opacity: bottomWordOpacity,
            scale: bottomWordScale,
          }}
          className="pointer-events-none absolute inset-x-0 bottom-[13vh] sm:bottom-[10vh] lg:bottom-[9vh] z-40 flex justify-center overflow-hidden will-change-transform"
        >
          <span className="relative inline-flex items-center font-extrabold uppercase tracking-[-0.04em] leading-[0.82] text-text whitespace-nowrap select-none text-[clamp(4.4rem,18vw,17rem)]">
            {secondWord}
            <span
              aria-hidden="true"
              className="ml-[0.04em] inline-block h-[0.14em] w-[0.14em] self-end mb-[0.12em] rounded-full bg-accent shadow-[0_0_24px_rgba(124,58,237,0.65)]"
            />
          </span>
        </motion.div>

        {/* Minimal scroll hint fading immediately as scrolling begins */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: cueOpacity }}
          className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5"
        >
          <span className="text-[10px] uppercase tracking-[0.26em] text-text-muted font-medium">
            Scroll
          </span>
          <span className="h-6 w-px bg-gradient-to-b from-accent/80 to-transparent" />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
