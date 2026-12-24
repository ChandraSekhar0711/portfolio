"use client";

import { FileText, Download } from "lucide-react";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionWrapper from "./SectionWrapper";
import Button from "./Button";

const Resume = () => {
  const { profile: personal } = usePortfolio();
  const resumeUrl = personal.resumeUrl || "/Thogiri_ChandraSekharRao.pdf";
  const downloadUrl = resumeUrl.startsWith("/api/files/")
    ? `${resumeUrl}${resumeUrl.includes("?") ? "&" : "?"}download=1`
    : resumeUrl;

  return (
    <SectionWrapper id="resume" className="bg-bg-secondary/35">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-3 text-sm font-medium text-accent">
            Curriculum Vitae
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12] text-text">
            Experience, skills, and education in one document.
          </h2>
          <p className="mt-3.5 text-base text-text-secondary leading-relaxed">
            A concise overview of my engineering experience, cloud certifications,
            technical stack, and project work.
          </p>
          <p className="mt-4 font-mono text-xs text-text-muted">
            React.js · Next.js · JavaScript · Node.js · Python · AWS · Docker · CI/CD
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button href={resumeUrl} variant="outline" icon={FileText} size="lg">
            View Resume
          </Button>
          <Button href={downloadUrl} download variant="primary" icon={Download} size="lg">
            Download PDF
          </Button>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Resume;
