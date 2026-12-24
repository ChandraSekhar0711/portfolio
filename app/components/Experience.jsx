"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase,
  MapPin,
  Calendar,
  FolderKanban,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  calculateDurationShort,
  formatExperienceDuration,
  parseDurationString,
} from "@/app/lib/experienceDates";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import Card from "./Card";

const INITIAL_VISIBLE_RESPONSIBILITIES = 4;

function buildProjectBlocks(job, jobIndex) {
  const hasStructuredProjects =
    Array.isArray(job?.projects) && job.projects.length > 0;

  if (hasStructuredProjects) {
    return job.projects
      .map((project, idx) => ({
        id: String(project?.id || `${job?.id || jobIndex}-proj-${idx}`),
        name: String(project?.name || "").trim() || `Project ${idx + 1}`,
        responsibilities: Array.isArray(project?.responsibilities)
          ? project.responsibilities.filter(Boolean)
          : [],
      }))
      .filter(
        (project) => project.name || project.responsibilities.length > 0
      );
  }

  if (Array.isArray(job?.bullets) && job.bullets.length > 0) {
    return [
      {
        id: `legacy-${job?.id || job?.company || jobIndex}`,
        name: "Key Responsibilities",
        responsibilities: job.bullets.filter(Boolean),
      },
    ];
  }

  return [];
}

function ExperienceOrgCard({ job, jobIndex }) {
  const projectBlocks = buildProjectBlocks(job, jobIndex);
  const [openProjectId, setOpenProjectId] = useState(
    () => projectBlocks[0]?.id || null
  );
  const [expandedRespMap, setExpandedRespMap] = useState({});

  const activeOpenProjectId =
    openProjectId !== null && !projectBlocks.some((p) => p.id === openProjectId)
      ? projectBlocks[0]?.id || null
      : openProjectId;

  const parsedLegacy = !job.startDate
    ? parseDurationString(job.duration)
    : null;
  const effectiveStartDate = job.startDate || parsedLegacy?.startDate || "";
  const effectiveIsCurrent =
    typeof job.isCurrent === "boolean"
      ? job.isCurrent
      : Boolean(parsedLegacy?.isCurrent);
  const effectiveEndDate = effectiveIsCurrent
    ? ""
    : job.endDate || parsedLegacy?.endDate || "";

  const durationLabel = formatExperienceDuration({
    startDate: effectiveStartDate,
    endDate: effectiveEndDate,
    isCurrent: effectiveIsCurrent,
    fallback: job.duration,
  });

  const computedShort =
    calculateDurationShort({
      startDate: effectiveStartDate,
      endDate: effectiveEndDate,
      isCurrent: effectiveIsCurrent,
    }) || job.durationShort;

  const toggleProject = (projectId) => {
    setOpenProjectId(activeOpenProjectId === projectId ? null : projectId);
  };

  const toggleResponsibilities = (projectId) => {
    setExpandedRespMap((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="relative sm:pl-14"
    >
      <span className="absolute left-0 top-2 hidden sm:flex w-10 h-10 rounded-full bg-accent/10 border border-accent/30 items-center justify-center">
        <Briefcase className="w-4 h-4 text-accent" aria-hidden="true" />
      </span>

      <Card className="p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-semibold text-text">{job.role}</h3>
            <p className="text-accent font-medium">{job.company}</p>
          </div>
          <div className="flex flex-col sm:items-end gap-1 text-sm text-text-muted shrink-0">
            {durationLabel && (
              <span className="flex items-center gap-1.5 flex-wrap sm:justify-end">
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{durationLabel}</span>
                {computedShort && (
                  <span className="text-xs text-text-muted/80">
                    ({computedShort})
                  </span>
                )}
              </span>
            )}
            {(job.location || job.type) && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {[job.location, job.type].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
        </div>

        {projectBlocks.length > 0 && (
          <div className="flex flex-col gap-3 mb-5">
            {projectBlocks.map((project, projectIndex) => {
              const isOpen = activeOpenProjectId === project.id;
              const items = project.responsibilities;
              const isRespExpanded = Boolean(expandedRespMap[project.id]);
              const hasMore = items.length > INITIAL_VISIBLE_RESPONSIBILITIES;
              const visibleItems = isRespExpanded
                ? items
                : items.slice(0, INITIAL_VISIBLE_RESPONSIBILITIES);
              const remainingCount =
                items.length - INITIAL_VISIBLE_RESPONSIBILITIES;
              const panelId = `exp-panel-${job.id || jobIndex}-${projectIndex}`;

              return (
                <div
                  key={project.id}
                  className={`rounded-xl border transition-colors overflow-hidden ${
                    isOpen
                      ? "border-accent/40 bg-bg-secondary/50"
                      : "border-border bg-bg-secondary/25 hover:border-accent/30"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleProject(project.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <FolderKanban
                        className="w-4 h-4 text-accent shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-text truncate">
                        {project.name}
                      </span>
                      {items.length > 0 && (
                        <span className="hidden sm:inline text-xs text-text-muted shrink-0">
                          {items.length}{" "}
                          {items.length === 1
                            ? "responsibility"
                            : "responsibilities"}
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-accent" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.24,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-3 border-t border-border/60">
                          {visibleItems.length > 0 ? (
                            <ul className="flex flex-col gap-2.5">
                              {visibleItems.map((responsibility, idx) => (
                                <li
                                  key={`${project.id}-resp-${idx}`}
                                  className="text-sm text-text-secondary leading-relaxed flex gap-2.5"
                                >
                                  <span
                                    className="text-accent mt-1.5 shrink-0"
                                    aria-hidden="true"
                                  >
                                    ▪
                                  </span>
                                  <span>{responsibility}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-text-muted">
                              No responsibilities added for this project yet.
                            </p>
                          )}

                          {hasMore && (
                            <button
                              type="button"
                              onClick={() => toggleResponsibilities(project.id)}
                              aria-expanded={isRespExpanded}
                              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md py-1"
                            >
                              {isRespExpanded ? (
                                <>
                                  <span>Show Less</span>
                                  <ChevronUp
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                </>
                              ) : (
                                <>
                                  <span>
                                    Load More ({remainingCount} more)
                                  </span>
                                  <ChevronDown
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        {Array.isArray(job.stack) && job.stack.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {job.stack.map((tech) => (
              <span
                key={tech}
                className="text-xs font-medium px-3 py-1 rounded-full bg-bg-secondary border border-border text-text-secondary"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </Card>
    </motion.li>
  );
}

const Experience = () => {
  const { experience } = usePortfolio();

  return (
    <SectionWrapper id="experience" className="bg-bg-secondary/40">
      <SectionHeading
        eyebrow="Career"
        title="Experience"
        subtitle="Where I've worked and what I've built."
      />

      <div className="relative max-w-3xl mx-auto">
        <div
          className="absolute left-[19px] top-2 bottom-2 w-px bg-border hidden sm:block"
          aria-hidden="true"
        />

        <ul className="flex flex-col gap-8">
          {experience.map((job, jobIndex) => (
            <ExperienceOrgCard
              key={job.id || job.company || jobIndex}
              job={job}
              jobIndex={jobIndex}
            />
          ))}
        </ul>
      </div>
    </SectionWrapper>
  );
};

export default Experience;
