"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Github, Linkedin, Code2, ArrowRight, Download } from "lucide-react";
import { usePortfolio } from "@/app/context/PortfolioContext";
import Button from "./Button";
import Tooltip from "./Tooltip";
import { AboutContent } from "./About";

// Single shared transparent-background portrait asset (easy to replace later).
const HERO_PORTRAIT_SRC = "/hero-portrait-cutout.png";

function HeroIntroColumn({ personal, downloadUrl, widthClass }) {
  return (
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
        <Button
          href="#contact"
          variant="ghost"
          size="sm"
          className="px-0 hover:bg-transparent hover:text-accent"
        >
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
}

function DesktopHeroAboutStage({
  personal,
  downloadUrl,
  firstWord,
  secondWord,
  canTilt,
}) {
  const stageRef = useRef(null);
  const [activeLayer, setActiveLayer] = useState("hero");

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    mass: 0.28,
    restDelta: 0.001,
  });

  // Binary switch (max once per section boundary) so only visible links are interactive
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const next = latest >= 0.6 ? "about" : "hero";
    setActiveLayer((prev) => (prev === next ? prev : next));
  });

  // Restrained fine-pointer 3D tilt (zero re-renders during mousemove)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPtrX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothPtrY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });

  const ptrRotateX = useTransform(smoothPtrY, [-0.5, 0.5], [3, -3]);
  const ptrRotateY = useTransform(smoothPtrX, [-0.5, 0.5], [-4, 4]);
  const ptrShiftX = useTransform(smoothPtrX, [-0.5, 0.5], [-10, 10]);
  const ptrShiftY = useTransform(smoothPtrY, [-0.5, 0.5], [-6, 6]);
  const bgPtrX = useTransform(smoothPtrX, [-0.5, 0.5], [14, -14]);
  const bgPtrY = useTransform(smoothPtrY, [-0.5, 0.5], [10, -10]);

  // --- STAGE 1: Oversized Editorial Intro Typography ---
  const topWordY = useTransform(smoothProgress, [0, 0.28], ["0%", "-40%"]);
  const topWordOpacity = useTransform(smoothProgress, [0, 0.08, 0.24], [1, 0.94, 0]);
  const topWordScale = useTransform(smoothProgress, [0, 0.28], [1, 1.06]);

  const bottomWordY = useTransform(smoothProgress, [0, 0.24], ["0%", "42%"]);
  const bottomWordOpacity = useTransform(smoothProgress, [0, 0.06, 0.21], [1, 0.92, 0]);
  const bottomWordScale = useTransform(smoothProgress, [0, 0.24], [1, 1.05]);

  const cueOpacity = useTransform(smoothProgress, [0, 0.06], [0.8, 0]);

  // --- Single Persistent Portrait Trajectory (Intro center -> Hero right -> About left) ---
  const portraitX = useTransform(
    smoothProgress,
    [0, 0.34, 0.5, 0.86, 1],
    ["0vw", "22vw", "22vw", "-24vw", "-24vw"]
  );
  const portraitY = useTransform(
    smoothProgress,
    [0, 0.34, 0.5, 0.68, 0.86, 1],
    ["0vh", "2vh", "2vh", "-4vh", "-2vh", "-2vh"]
  );
  const portraitScale = useTransform(
    smoothProgress,
    [0, 0.34, 0.5, 0.86, 1],
    [1, 0.92, 0.92, 0.84, 0.84]
  );

  // Ambient purple halo tracks directly behind the single portrait across all 3 stages
  const auraX = useTransform(
    smoothProgress,
    [0, 0.34, 0.5, 0.86, 1],
    ["0vw", "21vw", "21vw", "-23vw", "-23vw"]
  );
  const auraY = useTransform(
    smoothProgress,
    [0, 0.34, 0.86, 1],
    ["0vh", "4vh", "0vh", "0vh"]
  );
  const auraScale = useTransform(
    smoothProgress,
    [0, 0.34, 0.68, 1],
    [1, 1.08, 0.96, 0.94]
  );

  // Soft orbital ring reveals gently behind portrait on arrival in About
  const aboutRingOpacity = useTransform(smoothProgress, [0.68, 0.88], [0, 0.55]);
  const aboutRingScale = useTransform(smoothProgress, [0.68, 0.9], [0.88, 1]);

  // --- Hero Left-Column Content ---
  const heroOpacity = useTransform(smoothProgress, [0.1, 0.32, 0.5, 0.64], [0, 1, 1, 0]);
  const heroY = useTransform(smoothProgress, [0.1, 0.32, 0.5, 0.64], [40, 0, 0, -34]);
  const heroScale = useTransform(smoothProgress, [0.1, 0.32, 0.5, 0.64], [0.97, 1, 1, 0.97]);

  // --- About Right-Column Content ---
  const aboutOpacity = useTransform(smoothProgress, [0.58, 0.86], [0, 1]);
  const aboutY = useTransform(smoothProgress, [0.58, 0.86], [42, 0]);
  const aboutScale = useTransform(smoothProgress, [0.58, 0.86], [0.98, 1]);

  const handlePointerMove = (event) => {
    if (!canTilt || !stageRef.current || event.pointerType === "touch") return;
    const rect = stageRef.current.getBoundingClientRect();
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

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate h-[295vh]"
    >
      {/* Semantic anchor targets for NavBar smooth scroll & IntersectionObserver */}
      <div
        id="top"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[100vh] w-full"
      />
      <div
        id="about"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[100vh] w-full"
      />

      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* Existing base Hero ambient glow */}
        <div className="hero-glow absolute inset-0 -z-30" aria-hidden="true" />

        {/* Subtle architectural hairline grid */}
        <motion.div
          aria-hidden="true"
          style={canTilt ? { x: bgPtrX, y: bgPtrY } : undefined}
          className="pointer-events-none absolute inset-0 -z-20 opacity-[0.22] dark:opacity-[0.18] [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_46%,black_12%,transparent_82%)]"
        />

        {/* Ambient purple halo following the single portrait from center -> right -> left */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-10"
        >
          <motion.div
            style={{ x: auraX, y: auraY, scale: auraScale }}
            className="h-[580px] w-[580px] rounded-full bg-accent/[0.12] dark:bg-accent/[0.2] blur-[115px] will-change-transform"
          />
        </div>

        {/* Subtle orbital ring behind the portrait once it settles in About */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 bottom-[8vh] -translate-x-1/2 -z-10"
        >
          <motion.div
            style={{
              x: portraitX,
              opacity: aboutRingOpacity,
              scale: aboutRingScale,
            }}
            className="h-[410px] w-[410px] rounded-full border border-accent/20 dark:border-accent/25 will-change-transform"
          />
        </div>

        {/* LAYER 1A: Hero Left-Column Introduction */}
        <motion.div
          style={{ opacity: heroOpacity, y: heroY, scale: heroScale }}
          className={`absolute inset-0 flex items-center w-full px-[6%] sm:px-[10%] pt-16 pb-8 will-change-transform ${
            activeLayer === "hero" ? "z-20 pointer-events-auto" : "z-10 pointer-events-none"
          }`}
        >
          <div className="max-w-6xl mx-auto w-full">
            <HeroIntroColumn
              personal={personal}
              downloadUrl={downloadUrl}
              widthClass="max-w-xl lg:max-w-[48%] xl:max-w-xl"
            />
          </div>
        </motion.div>

        {/* LAYER 1B: About Right-Column Content (Portrait settles cleanly on the left) */}
        <motion.div
          style={{ opacity: aboutOpacity, y: aboutY, scale: aboutScale }}
          className={`absolute inset-0 flex items-center w-full px-[6%] sm:px-[10%] pt-16 pb-8 will-change-transform ${
            activeLayer === "about" ? "z-20 pointer-events-auto" : "z-10 pointer-events-none"
          }`}
        >
          <div className="max-w-6xl mx-auto w-full flex justify-end">
            <div className="w-full lg:w-[54%] xl:w-[55%]">
              <AboutContent canTilt={canTilt} align="left" showHeading />
            </div>
          </div>
        </motion.div>

        {/* LAYER 2: Oversized Editorial Name – TOP line (behind portrait) */}
        <motion.div
          aria-hidden="true"
          style={{ y: topWordY, opacity: topWordOpacity, scale: topWordScale }}
          className="pointer-events-none absolute inset-x-0 top-[14vh] z-20 flex justify-center overflow-hidden will-change-transform"
        >
          <span className="font-extrabold uppercase tracking-[-0.04em] leading-[0.82] text-text whitespace-nowrap select-none text-[clamp(4.4rem,17.5vw,16.5rem)]">
            {firstWord}
          </span>
        </motion.div>

        {/* LAYER 3: SINGLE PERSISTENT PORTRAIT (Intro center -> Hero right -> About left) */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-30">
          <motion.div
            style={{ x: portraitX, y: portraitY, scale: portraitScale }}
            className="h-[82vh] aspect-[896/1200] origin-bottom will-change-transform [perspective:1200px]"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={
                canTilt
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
                sizes="(min-width: 1280px) 620px, 520px"
                className="object-contain object-bottom select-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_26px_46px_rgba(0,0,0,0.72)]"
                draggable={false}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* LAYER 4: Oversized Editorial Name – BOTTOM line (in front of torso) */}
        <motion.div
          aria-hidden="true"
          style={{ y: bottomWordY, opacity: bottomWordOpacity, scale: bottomWordScale }}
          className="pointer-events-none absolute inset-x-0 bottom-[9vh] z-40 flex justify-center overflow-hidden will-change-transform"
        >
          <span className="relative inline-flex items-center font-extrabold uppercase tracking-[-0.04em] leading-[0.82] text-text whitespace-nowrap select-none text-[clamp(4.4rem,18vw,17rem)]">
            {secondWord}
            <span
              aria-hidden="true"
              className="ml-[0.04em] inline-block h-[0.14em] w-[0.14em] self-end mb-[0.12em] rounded-full bg-accent shadow-[0_0_24px_rgba(124,58,237,0.65)]"
            />
          </span>
        </motion.div>

        {/* Minimal scroll hint fading immediately on scroll */}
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
    </div>
  );
}

function MobileHeroAboutStage({ personal, downloadUrl, firstWord, secondWord }) {
  const mobileHeroRef = useRef(null);

  const { scrollYProgress: mobileProgress } = useScroll({
    target: mobileHeroRef,
    offset: ["start start", "end end"],
  });
  const smoothMobile = useSpring(mobileProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.25,
  });

  const mTopY = useTransform(smoothMobile, [0, 0.55], ["0%", "-38%"]);
  const mTopOpacity = useTransform(smoothMobile, [0, 0.14, 0.5], [1, 0.94, 0]);
  const mBotY = useTransform(smoothMobile, [0, 0.48], ["0%", "42%"]);
  const mBotOpacity = useTransform(smoothMobile, [0, 0.12, 0.44], [1, 0.92, 0]);
  const mCueOpacity = useTransform(smoothMobile, [0, 0.12], [0.8, 0]);
  const mHeroOpacity = useTransform(smoothMobile, [0.22, 0.64], [0, 1]);
  const mHeroY = useTransform(smoothMobile, [0.22, 0.64], [36, 0]);
  const mPortraitY = useTransform(smoothMobile, [0, 0.78, 1], ["0vh", "12vh", "14vh"]);
  const mPortraitScale = useTransform(smoothMobile, [0, 0.78, 1], [1, 0.6, 0.58]);
  const mPortraitOpacity = useTransform(smoothMobile, [0, 0.4, 0.85], [1, 0.76, 0.16]);

  return (
    <>
      <section
        id="top"
        ref={mobileHeroRef}
        className="relative isolate h-[160vh] sm:h-[170vh]"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
          <div className="hero-glow absolute inset-0 -z-30" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-[340px] w-[340px] sm:h-[460px] sm:w-[460px] rounded-full bg-accent/[0.11] dark:bg-accent/[0.18] blur-[100px]"
          />

          <motion.div
            style={{ opacity: mHeroOpacity, y: mHeroY }}
            className="relative z-10 w-full px-[6%] sm:px-[10%] pt-16 pb-8 will-change-transform"
          >
            <div className="max-w-6xl mx-auto w-full">
              <HeroIntroColumn
                personal={personal}
                downloadUrl={downloadUrl}
                widthClass="max-w-xl"
              />
            </div>
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={{ y: mTopY, opacity: mTopOpacity }}
            className="pointer-events-none absolute inset-x-0 top-[21vh] sm:top-[18vh] z-20 flex justify-center overflow-hidden"
          >
            <span className="font-extrabold uppercase tracking-[-0.04em] leading-[0.82] text-text whitespace-nowrap select-none text-[clamp(4.2rem,17vw,11rem)]">
              {firstWord}
            </span>
          </motion.div>

          <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-30">
            <motion.div
              style={{
                y: mPortraitY,
                scale: mPortraitScale,
                opacity: mPortraitOpacity,
              }}
              className="relative h-[64vh] sm:h-[72vh] aspect-[896/1200] origin-bottom will-change-transform"
            >
              <Image
                src={HERO_PORTRAIT_SRC}
                alt={personal.name || "Chandra Sekhar Rao portrait"}
                fill
                priority
                sizes="(min-width: 640px) 480px, 380px"
                className="object-contain object-bottom select-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_26px_46px_rgba(0,0,0,0.72)]"
                draggable={false}
              />
            </motion.div>
          </div>

          <motion.div
            aria-hidden="true"
            style={{ y: mBotY, opacity: mBotOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-[13vh] sm:bottom-[10vh] z-40 flex justify-center overflow-hidden"
          >
            <span className="relative inline-flex items-center font-extrabold uppercase tracking-[-0.04em] leading-[0.82] text-text whitespace-nowrap select-none text-[clamp(4.2rem,17.5vw,11.5rem)]">
              {secondWord}
              <span
                aria-hidden="true"
                className="ml-[0.04em] inline-block h-[0.14em] w-[0.14em] self-end mb-[0.12em] rounded-full bg-accent shadow-[0_0_22px_rgba(124,58,237,0.65)]"
              />
            </span>
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={{ opacity: mCueOpacity }}
            className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5"
          >
            <span className="text-[10px] uppercase tracking-[0.26em] text-text-muted font-medium">
              Scroll
            </span>
            <span className="h-6 w-px bg-gradient-to-b from-accent/80 to-transparent" />
          </motion.div>
        </div>
      </section>

      <section
        id="about"
        className="relative isolate w-full px-[6%] sm:px-[10%] py-20 scroll-mt-24 overflow-x-clip"
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-12">
          <div className="relative w-[220px] sm:w-[260px] md:w-[280px] aspect-[896/1200] shrink-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full bg-accent/[0.12] dark:bg-accent/[0.2] blur-[54px]"
            />
            <Image
              src={HERO_PORTRAIT_SRC}
              alt={personal.name || "Chandra Sekhar Rao portrait"}
              fill
              sizes="(min-width: 768px) 280px, 220px"
              className="object-contain object-bottom drop-shadow-[0_20px_32px_rgba(0,0,0,0.3)] dark:drop-shadow-[0_24px_40px_rgba(0,0,0,0.68)]"
            />
          </div>
          <div className="flex-1 w-full">
            <AboutContent canTilt={false} align="left" showHeading animateInView />
          </div>
        </div>
      </section>
    </>
  );
}

export default function HeroAboutStage() {
  const { profile: personal } = usePortfolio();
  const prefersReducedMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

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

  if (prefersReducedMotion) {
    return (
      <>
        <section
          id="top"
          className="relative isolate min-h-screen flex items-center px-[6%] sm:px-[10%] pt-28 pb-16 overflow-x-clip"
        >
          <div className="hero-glow absolute inset-0 -z-20" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[6%] top-1/2 -translate-y-1/2 -z-10 h-[360px] w-[360px] lg:h-[520px] lg:w-[520px] rounded-full bg-accent/[0.11] dark:bg-accent/[0.18] blur-[110px]"
          />
          <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center">
            <HeroIntroColumn
              personal={personal}
              downloadUrl={downloadUrl}
              widthClass="max-w-xl"
            />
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

        <section
          id="about"
          className="w-full px-[6%] sm:px-[10%] py-20 sm:py-24 scroll-mt-24"
        >
          <div className="max-w-6xl mx-auto">
            <AboutContent canTilt={false} align="left" showHeading />
          </div>
        </section>
      </>
    );
  }

  if (!isDesktop) {
    return (
      <MobileHeroAboutStage
        personal={personal}
        downloadUrl={downloadUrl}
        firstWord={firstWord}
        secondWord={secondWord}
      />
    );
  }

  return (
    <DesktopHeroAboutStage
      personal={personal}
      downloadUrl={downloadUrl}
      firstWord={firstWord}
      secondWord={secondWord}
      canTilt={canTilt}
    />
  );
}
