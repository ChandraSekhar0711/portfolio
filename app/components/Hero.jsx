"use client";

import * as motion from "motion/react-client";
import { Github, Linkedin, Code2, ArrowRight, Download } from "lucide-react";
import { fadeUp, scaleIn, stagger } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import Button from "./Button";
import HeroCode from "./HeroCode";

const Hero = () => {
  const { profile: personal } = usePortfolio();
  const downloadUrl = personal.resumeUrl?.startsWith("/api/files/")
    ? `${personal.resumeUrl}${personal.resumeUrl.includes("?") ? "&" : "?"}download=1`
    : personal.resumeUrl || "/Thogiri_ChandraSekharRao.pdf";

  return (
    <section
      id="top"
      className="relative isolate w-full px-5 sm:px-8 lg:px-12 pt-28 pb-16 sm:pt-36 sm:pb-24"
    >
      <div
        className="architectural-grid pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-14 items-stretch">
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          animate="show"
          className="flex flex-col justify-center gap-6"
        >
          <motion.p
            variants={fadeUp}
            className="text-sm font-medium text-text-secondary"
          >
            <span className="text-accent">{personal.availability}</span>
            {personal.location && (
              <>
                <span aria-hidden="true" className="mx-2 text-border-strong">
                  ·
                </span>
                <span>{personal.location}</span>
              </>
            )}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-bold tracking-[-0.035em] leading-[1.06] text-text max-w-[18ch]"
          >
            Building scalable, reliable{" "}
            <span className="text-accent">web software</span> that lasts.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="max-w-[54ch] text-base sm:text-lg text-text-secondary leading-relaxed"
          >
            {personal.name} is a software engineer with{" "}
            <span className="tabular-nums text-text font-medium">
              {personal.yearsExperience}+
            </span>{" "}
            years of experience delivering modern web applications and production
            systems with React.js, Next.js, Node.js, Python, and AWS.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <Button href="#projects" variant="primary" size="lg" icon={ArrowRight}>
              View Projects
            </Button>
            <Button
              href={downloadUrl}
              download
              variant="outline"
              size="lg"
              icon={Download}
            >
              Download Resume
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-border max-w-md text-sm text-text-secondary"
          >
            {personal.links?.github && (
              <a
                href={personal.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-accent"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            {personal.links?.linkedin && (
              <a
                href={personal.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-accent"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            )}
            {personal.links?.leetcode && (
              <a
                href={personal.links.leetcode}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-accent"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>LeetCode</span>
              </a>
            )}
          </motion.div>
        </motion.div>

        <motion.div
          variants={scaleIn}
          initial="hidden"
          animate="show"
          className="w-full flex flex-col"
        >
          <HeroCode />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
