"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, FolderKanban, Plus, Trash2, X } from "lucide-react";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-text-secondary";

function createProjectId() {
  return `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyProject() {
  return {
    id: createProjectId(),
    name: "",
    responsibilities: [""],
  };
}

export function normalizeProjectsForEditor(item) {
  if (Array.isArray(item?.projects) && item.projects.length > 0) {
    return item.projects.map((project, index) => ({
      id: project?.id || `proj-${index + 1}`,
      name: String(project?.name || ""),
      responsibilities:
        Array.isArray(project?.responsibilities) && project.responsibilities.length > 0
          ? project.responsibilities.map((r) => String(r || ""))
          : [""],
    }));
  }

  // Backward-compatible migration: keep legacy bullets editable as a single project entry
  if (Array.isArray(item?.bullets) && item.bullets.length > 0) {
    return [
      {
        id: "proj-legacy-1",
        name: "",
        responsibilities: item.bullets.map((b) => String(b || "")),
      },
    ];
  }

  return [createEmptyProject()];
}

export default function ExperienceProjectsEditor({ projects = [], onChange }) {
  const safeProjects = Array.isArray(projects) ? projects : [];
  const [expandedId, setExpandedId] = useState(() => safeProjects[0]?.id || null);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);

  const togglePanel = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  const handleAddProject = () => {
    const next = createEmptyProject();
    onChange([...safeProjects, next]);
    setExpandedId(next.id);
    setConfirmRemoveId(null);
  };

  const handleRemoveProject = (id) => {
    const remaining = safeProjects.filter((project) => project.id !== id);
    onChange(remaining);
    setConfirmRemoveId(null);
    if (expandedId === id) {
      setExpandedId(remaining[0]?.id || null);
    }
  };

  const handleUpdateProjectName = (id, name) => {
    onChange(
      safeProjects.map((project) =>
        project.id === id ? { ...project, name } : project
      )
    );
  };

  const handleUpdateResponsibility = (projectId, index, value) => {
    onChange(
      safeProjects.map((project) => {
        if (project.id !== projectId) return project;
        const nextList = [...project.responsibilities];
        nextList[index] = value;
        return { ...project, responsibilities: nextList };
      })
    );
  };

  const handleAddResponsibility = (projectId, afterIndex) => {
    onChange(
      safeProjects.map((project) => {
        if (project.id !== projectId) return project;
        const nextList = [...project.responsibilities];
        nextList.splice(afterIndex + 1, 0, "");
        return { ...project, responsibilities: nextList };
      })
    );
  };

  const handleRemoveResponsibility = (projectId, index) => {
    onChange(
      safeProjects.map((project) => {
        if (project.id !== projectId) return project;
        const nextList = project.responsibilities.filter((_, i) => i !== index);
        return {
          ...project,
          responsibilities: nextList.length > 0 ? nextList : [""],
        };
      })
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-text flex items-center gap-1.5">
            <FolderKanban className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Projects Under This Organization</span>
          </p>
          <p className="mt-0.5 text-xs text-text-muted">
            Add one or more projects with separate roles and responsibilities. Only one panel stays open at a time.
          </p>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-text-muted">
          {safeProjects.length} {safeProjects.length === 1 ? "project" : "projects"}
        </span>
      </div>

      <div className="space-y-2.5">
        {safeProjects.map((project, projectIndex) => {
          const isOpen = expandedId === project.id;
          const responsibilities =
            Array.isArray(project.responsibilities) && project.responsibilities.length > 0
              ? project.responsibilities
              : [""];
          const filledCount = responsibilities.filter((r) => String(r).trim()).length;
          const headerTitle =
            project.name.trim() || `Untitled Project ${projectIndex + 1}`;
          const isConfirming = confirmRemoveId === project.id;

          return (
            <div
              key={project.id}
              className={`rounded-xl border bg-bg-secondary/40 transition-colors ${
                isOpen ? "border-accent/45" : "border-border"
              }`}
            >
              {/* Collapsible Header */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-4">
                <button
                  type="button"
                  onClick={() => togglePanel(project.id)}
                  aria-expanded={isOpen}
                  className="flex flex-1 min-w-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-text-muted shrink-0">
                    {String(projectIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate text-sm font-medium text-text">
                    {headerTitle}
                  </span>
                  <span className="hidden sm:inline-flex shrink-0 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] text-text-muted tabular-nums">
                    {filledCount} {filledCount === 1 ? "responsibility" : "responsibilities"}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRemoveProject(project.id)}
                        className="rounded-lg bg-danger px-2.5 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(null)}
                        className="rounded-lg border border-border bg-card px-2 py-1 text-[11px] text-text-secondary hover:text-text"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveId(project.id)}
                      aria-label={`Remove ${headerTitle}`}
                      title="Remove project"
                      className="rounded-lg border border-transparent p-1.5 text-text-muted transition-colors hover:border-danger/40 hover:bg-card hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded Content */}
              {isOpen && (
                <div className="border-t border-border bg-card/80 p-4 rounded-b-xl space-y-4">
                  <div>
                    <label
                      htmlFor={`exp-project-name-${project.id}`}
                      className={LABEL_CLASS}
                    >
                      Project Name
                    </label>
                    <input
                      id={`exp-project-name-${project.id}`}
                      type="text"
                      maxLength={120}
                      placeholder="e.g., Enterprise Analytics Dashboard"
                      className={INPUT_CLASS}
                      value={project.name}
                      onChange={(e) =>
                        handleUpdateProjectName(project.id, e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-text-secondary">
                        Roles &amp; Responsibilities
                      </label>
                      <span className="text-[11px] text-text-muted tabular-nums">
                        {filledCount} added (max 25)
                      </span>
                    </div>

                    <div className="space-y-2">
                      {responsibilities.map((resp, respIndex) => (
                        <div key={`${project.id}-resp-${respIndex}`} className="flex items-center gap-2">
                          <span
                            className="hidden sm:inline-flex w-5 shrink-0 justify-end font-mono text-[11px] tabular-nums text-text-muted"
                            aria-hidden="true"
                          >
                            {respIndex + 1}.
                          </span>
                          <input
                            type="text"
                            maxLength={600}
                            placeholder={`Responsibility ${respIndex + 1}`}
                            aria-label={`Project ${projectIndex + 1} responsibility ${respIndex + 1}`}
                            className={INPUT_CLASS}
                            value={resp}
                            onChange={(e) =>
                              handleUpdateResponsibility(
                                project.id,
                                respIndex,
                                e.target.value
                              )
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && responsibilities.length < 25) {
                                e.preventDefault();
                                handleAddResponsibility(project.id, respIndex);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleAddResponsibility(project.id, respIndex)}
                            disabled={responsibilities.length >= 25}
                            aria-label="Add another responsibility"
                            title="Add another responsibility"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-text-secondary transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveResponsibility(project.id, respIndex)
                            }
                            disabled={responsibilities.length <= 1 && !resp.trim()}
                            aria-label={`Remove responsibility ${respIndex + 1}`}
                            title="Remove responsibility"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-text-muted transition-colors hover:border-danger hover:text-danger disabled:opacity-35"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {safeProjects.length === 0 && (
          <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-text-muted">
            No projects added yet under this organization. Click below to add your first project.
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleAddProject}
        disabled={safeProjects.length >= 15}
        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-accent/50 bg-accent/5 px-4 py-2.5 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/10 disabled:opacity-50"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {safeProjects.length === 0 ? "Add Project" : "Add Another Project"}
        </span>
      </button>
    </div>
  );
}
