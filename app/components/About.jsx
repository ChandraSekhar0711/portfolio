"use client";

import * as motion from "motion/react-client";
import { fadeUp, scaleIn, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import Image from "next/image";
import portfolioImage from "../../assets/portfolio.jpg";

const About = () => {
  const { profile: personal, education, certifications } = usePortfolio();

  return (
    <SectionWrapper id="about" bordered={false}>
      <div className="grid lg:grid-cols-[0.82fr_1.18fr] gap-12 lg:gap-20 items-start">
        <motion.div
          variants={scaleIn}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mx-auto w-full max-w-[340px] lg:mx-0"
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-border bg-bg-secondary">
            <Image
              src={portfolioImage}
              alt={`Portrait of ${personal.name}`}
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 340px, 90vw"
            />
          </div>
          <p className="mt-3 text-xs text-text-muted">
            {personal.shortName} · {personal.location}
          </p>
        </motion.div>

        <div className="flex flex-col">
          <SectionHeading
            index="01"
            eyebrow="About"
            title="Engineering interfaces that hold up in production."
            align="left"
          />

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="space-y-4 text-base text-text-secondary leading-relaxed max-w-[64ch]"
          >
            <p>
              I&apos;m a software engineer with{" "}
              <span className="tabular-nums text-text font-medium">
                {personal.yearsExperience}+
              </span>{" "}
              years of experience spanning frontend engineering, full-stack
              application development, cloud infrastructure, and production
              reliability. My core focus is building fast, maintainable web
              experiences with React.js, JavaScript, and Next.js.
            </p>
            <p>
              Beyond the UI layer, I work with Node.js, Python, REST APIs, AWS,
              Docker, and CI/CD pipelines—giving me end-to-end perspective on
              how features move from code review to stable production systems.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="mt-10 divide-y divide-border border-y border-border"
          >
            <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <div>
                <p className="text-xs font-medium text-text-muted">Education</p>
                <h3 className="mt-0.5 text-base font-semibold text-text">
                  {education?.degree}
                </h3>
                <p className="text-sm text-text-secondary">
                  {education?.school} · {education?.location}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-text-muted shrink-0">
                {education?.duration}
              </span>
            </div>

            {(certifications || []).map((cert) => (
              <div
                key={cert.title}
                className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
              >
                <div>
                  <p className="text-xs font-medium text-text-muted">Certification</p>
                  <h3 className="mt-0.5 text-base font-semibold text-text">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-text-secondary">{cert.issuer}</p>
                </div>
                {cert.duration && (
                  <span className="text-xs font-mono tabular-nums text-text-muted shrink-0">
                    {cert.duration}
                  </span>
                )}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default About;
