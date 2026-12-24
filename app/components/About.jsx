"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { GraduationCap, Award } from "lucide-react";
import { fadeUp, scaleIn, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import Card from "./Card";

const HERO_PORTRAIT_SRC = "/hero-portrait-cutout.png";

export function AboutTiltCard({ children, canTilt = false, className = "" }) {
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const enabled = canTilt && !prefersReducedMotion;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const lift = useMotionValue(0);
  const springCfg = { stiffness: 230, damping: 24, mass: 0.6 };

  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), springCfg);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-4, 4]), springCfg);
  const y = useSpring(lift, springCfg);

  const handleMove = (event) => {
    if (!enabled || !cardRef.current || event.pointerType === "touch") return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    px.set(Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5)));
    py.set(Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5)));
    lift.set(-3);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
    lift.set(0);
  };

  return (
    <div className="[perspective:900px]">
      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={
          enabled
            ? {
                rotateX,
                rotateY,
                y,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        className={`h-full will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function AboutContent({
  canTilt = false,
  align = "left",
  showHeading = true,
  animateInView = false,
}) {
  const { education, certifications } = usePortfolio();
  const wrapperMotionProps = animateInView
    ? {
        variants: fadeUp,
        initial: "hidden",
        whileInView: "show",
        viewport: viewportOnce,
      }
    : {};

  return (
    <div className="flex flex-col gap-5">
      {showHeading && (
        <div className={align === "left" ? "text-left" : "text-center mx-auto"}>
          <p className="text-sm uppercase tracking-[0.2em] text-accent font-semibold mb-2.5">
            Introduction
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text">
            About Me
          </h2>
        </div>
      )}

      <motion.p
        {...wrapperMotionProps}
        className="text-text-secondary leading-relaxed text-[15px] sm:text-base"
      >
        I&apos;m a software engineer with around 5 years of experience working across frontend
        development, full-stack applications, cloud infrastructure and production engineering. My
        primary focus is building modern web applications with React.js, JavaScript and Next.js. I
        also work with Node.js, Python, REST APIs, AWS and cloud-native technologies.
      </motion.p>

      <motion.p
        {...wrapperMotionProps}
        className="text-text-secondary leading-relaxed text-[15px] sm:text-base"
      >
        Alongside application development, I&apos;ve worked with CI/CD pipelines, Docker, Git and
        production support, giving me a broader understanding of how software moves from
        development to production and how systems are maintained reliably. I enjoy solving
        practical engineering problems, improving user experiences, and continuously learning.
      </motion.p>

      <motion.div
        {...wrapperMotionProps}
        className="grid sm:grid-cols-2 gap-4 mt-2"
      >
        <AboutTiltCard canTilt={canTilt}>
          <Card className="p-5 flex items-start gap-3 h-full">
            <GraduationCap className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-text text-sm">{education.degree}</h3>
              <p className="text-text-muted text-sm mt-0.5">
                {education.school}, {education.location}
              </p>
            </div>
          </Card>
        </AboutTiltCard>

        {certifications.map((cert) => (
          <AboutTiltCard key={cert.title} canTilt={canTilt}>
            <Card className="p-5 flex items-start gap-3 h-full">
              <Award className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-semibold text-text text-sm">{cert.title}</h3>
                <p className="text-text-muted text-sm mt-0.5">{cert.issuer}</p>
              </div>
            </Card>
          </AboutTiltCard>
        ))}
      </motion.div>
    </div>
  );
}

const About = () => {
  const { profile: personal } = usePortfolio();
  return (
    <SectionWrapper id="about">
      <SectionHeading eyebrow="Introduction" title="About Me" />

      <div className="flex w-full flex-col lg:flex-row items-center gap-12 lg:gap-16">
        <motion.div
          variants={scaleIn}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="relative w-60 sm:w-72 lg:w-80 aspect-[896/1200] shrink-0"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-full bg-accent/[0.12] dark:bg-accent/[0.2] blur-[60px]"
          />
          <Image
            src={HERO_PORTRAIT_SRC}
            alt={personal.name || "Profile portrait"}
            fill
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 288px, 240px"
            className="object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_26px_46px_rgba(0,0,0,0.72)]"
          />
        </motion.div>

        <div className="flex-1 w-full">
          <AboutContent showHeading={false} animateInView />
        </div>
      </div>
    </SectionWrapper>
  );
};

export default About;
