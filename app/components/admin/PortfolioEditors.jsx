"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Card from "../Card";
import Button from "../Button";
import ExperienceProjectsEditor, {
  createEmptyProject,
  normalizeProjectsForEditor,
} from "./ExperienceProjectsEditor";
import {
  calculateDurationShort,
  formatExperienceDuration,
  parseDurationString,
  validateExperienceDates,
} from "@/app/lib/experienceDates";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-text-secondary";

function linesToArray(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function commaToArray(text) {
  return String(text || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatBytes(bytes) {
  const num = Number(bytes) || 0;
  if (num <= 0) return "";
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function appendDownloadParam(url) {
  if (!url) return "";
  if (!url.startsWith("/api/files/")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}download=1`;
}

function resolvePreviewUrl(url, previewUrls) {
  if (!url) return "";
  return (previewUrls && previewUrls[url]) || url;
}

function StatusBadge({ published }) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-xs ${
        published ? "text-success" : "text-text-muted"
      }`}
    >
      {published ? (
        <Eye className="h-3 w-3" aria-hidden="true" />
      ) : (
        <EyeOff className="h-3 w-3" aria-hidden="true" />
      )}
      {published ? "Published" : "Draft"}
    </span>
  );
}

export function ProfileEditor({
  initialProfile,
  previewUrls,
  onUploadFile,
  onSave,
  saving,
}) {
  const resumeInputRef = useRef(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState("");
  const [resumeDraftNotice, setResumeDraftNotice] = useState(false);

  const [form, setForm] = useState(() => ({
    name: initialProfile?.name || "",
    shortName: initialProfile?.shortName || "",
    role: initialProfile?.role || "",
    altRole: initialProfile?.altRole || "",
    email: initialProfile?.email || "",
    location: initialProfile?.location || "",
    yearsExperience: initialProfile?.yearsExperience ?? 0,
    availability: initialProfile?.availability || "",
    resumeUrl: initialProfile?.resumeUrl || "",
    resumeFileName: initialProfile?.resumeFileName || "",
    resumeSize: initialProfile?.resumeSize || 0,
    links: {
      github: initialProfile?.links?.github || "",
      linkedin: initialProfile?.links?.linkedin || "",
      leetcode: initialProfile?.links?.leetcode || "",
      portfolio: initialProfile?.links?.portfolio || "",
    },
    education: {
      degree: initialProfile?.education?.degree || "",
      school: initialProfile?.education?.school || "",
      location: initialProfile?.education?.location || "",
      duration: initialProfile?.education?.duration || "",
    },
    certifications: Array.isArray(initialProfile?.certifications)
      ? initialProfile.certifications.map((c) => ({ ...c }))
      : [],
    published: initialProfile?.published !== false,
  }));

  useEffect(() => {
    if (!initialProfile) return;
    setForm({
      name: initialProfile.name || "",
      shortName: initialProfile.shortName || "",
      role: initialProfile.role || "",
      altRole: initialProfile.altRole || "",
      email: initialProfile.email || "",
      location: initialProfile.location || "",
      yearsExperience: initialProfile.yearsExperience ?? 0,
      availability: initialProfile.availability || "",
      resumeUrl: initialProfile.resumeUrl || "",
      resumeFileName: initialProfile.resumeFileName || "",
      resumeSize: initialProfile.resumeSize || 0,
      links: {
        github: initialProfile.links?.github || "",
        linkedin: initialProfile.links?.linkedin || "",
        leetcode: initialProfile.links?.leetcode || "",
        portfolio: initialProfile.links?.portfolio || "",
      },
      education: {
        degree: initialProfile.education?.degree || "",
        school: initialProfile.education?.school || "",
        location: initialProfile.education?.location || "",
        duration: initialProfile.education?.duration || "",
      },
      certifications: Array.isArray(initialProfile.certifications)
        ? initialProfile.certifications.map((c) => ({ ...c }))
        : [],
      published: initialProfile.published !== false,
    });
    setResumeDraftNotice(false);
  }, [initialProfile]);

  async function handleResumeFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setResumeUploadError("");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setResumeUploadError("Please select a valid PDF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setResumeUploadError("Resume PDF must be 5 MB or smaller.");
      return;
    }

    setUploadingResume(true);
    try {
      const uploaded = await onUploadFile(file, "resume");
      if (!uploaded) return;
      setForm((prev) => ({
        ...prev,
        resumeUrl: uploaded.url,
        resumeFileName: uploaded.fileName || file.name,
        resumeSize: uploaded.size || file.size,
      }));
      setResumeDraftNotice(true);
    } catch (err) {
      setResumeUploadError(err?.message || "Failed to upload resume.");
    } finally {
      setUploadingResume(false);
    }
  }

  function updateCert(index, field, value) {
    setForm((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c, i) =>
        i === index ? { ...c, [field]: value } : c
      ),
    }));
  }

  function addCert() {
    setForm((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { title: "", issuer: "", duration: "" },
      ],
    }));
  }

  function removeCert(index) {
    setForm((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const ok = await onSave({
      ...form,
      yearsExperience: Number(form.yearsExperience) || 0,
    });
    if (ok) {
      setResumeDraftNotice(false);
    }
  }

  const currentResumePreview = resolvePreviewUrl(form.resumeUrl, previewUrls);
  const currentResumeDownload = appendDownloadParam(currentResumePreview);
  const resumeLabel =
    form.resumeFileName ||
    (form.resumeUrl?.startsWith("/api/files/")
      ? "Uploaded Resume (PDF)"
      : form.resumeUrl?.split("/").pop() || "No resume selected");

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card hover={false} className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-text">Resume (PDF)</h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Upload or replace your resume PDF (max 5 MB). Click &ldquo;Save Profile &amp; Education&rdquo; below to publish changes to the Recruiter View.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, published: e.target.checked }))
              }
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            Published
          </label>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-bg p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">{resumeLabel}</p>
              <p className="mt-0.5 text-xs text-text-muted">
                {form.resumeSize > 0 ? `${formatBytes(form.resumeSize)} · ` : ""}
                {resumeDraftNotice
                  ? "Uploaded — click Save Profile & Education to publish"
                  : form.resumeUrl?.startsWith("/api/files/")
                  ? "Stored securely in Firestore"
                  : "Static asset path"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleResumeFileChange}
              className="hidden"
            />
            {currentResumePreview && (
              <>
                <a
                  href={currentResumePreview}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </a>
                <a
                  href={currentResumeDownload}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </a>
              </>
            )}
            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              disabled={uploadingResume || saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-text px-3.5 py-2 text-xs font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {uploadingResume ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {uploadingResume
                  ? "Uploading…"
                  : form.resumeUrl
                  ? "Replace Resume"
                  : "Upload Resume"}
              </span>
            </button>
          </div>
        </div>

        {resumeUploadError && (
          <p role="alert" className="mt-2.5 text-xs text-danger">
            {resumeUploadError}
          </p>
        )}

        <div className="mt-4">
          <label className={LABEL_CLASS}>Resume Path / URL (auto-filled on upload)</label>
          <input
            className={INPUT_CLASS}
            value={form.resumeUrl}
            onChange={(e) => {
              setForm({ ...form, resumeUrl: e.target.value, resumeFileName: "", resumeSize: 0 });
              setResumeDraftNotice(false);
            }}
          />
        </div>
      </Card>

      <Card hover={false} className="p-5 sm:p-6">
        <h3 className="mb-4 text-base font-semibold text-text">Personal Details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Full Name *</label>
            <input
              required
              className={INPUT_CLASS}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Display / Short Name</label>
            <input
              className={INPUT_CLASS}
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Primary Role *</label>
            <input
              required
              className={INPUT_CLASS}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Years of Experience</label>
            <input
              type="number"
              min="0"
              max="80"
              className={INPUT_CLASS}
              value={form.yearsExperience}
              onChange={(e) =>
                setForm({ ...form, yearsExperience: e.target.value })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Public Contact Email</label>
            <input
              type="email"
              className={INPUT_CLASS}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Location</label>
            <input
              className={INPUT_CLASS}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Availability Banner</label>
            <input
              className={INPUT_CLASS}
              value={form.availability}
              onChange={(e) =>
                setForm({ ...form, availability: e.target.value })
              }
            />
          </div>
        </div>
      </Card>

      <Card hover={false} className="p-5 sm:p-6">
        <h3 className="mb-4 text-base font-semibold text-text">Social Links</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>GitHub URL</label>
            <input
              type="url"
              className={INPUT_CLASS}
              value={form.links.github}
              onChange={(e) =>
                setForm({
                  ...form,
                  links: { ...form.links, github: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>LinkedIn URL</label>
            <input
              type="url"
              className={INPUT_CLASS}
              value={form.links.linkedin}
              onChange={(e) =>
                setForm({
                  ...form,
                  links: { ...form.links, linkedin: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>LeetCode URL</label>
            <input
              type="url"
              className={INPUT_CLASS}
              value={form.links.leetcode}
              onChange={(e) =>
                setForm({
                  ...form,
                  links: { ...form.links, leetcode: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Portfolio URL</label>
            <input
              type="url"
              className={INPUT_CLASS}
              value={form.links.portfolio}
              onChange={(e) =>
                setForm({
                  ...form,
                  links: { ...form.links, portfolio: e.target.value },
                })
              }
            />
          </div>
        </div>
      </Card>

      <Card hover={false} className="p-5 sm:p-6">
        <h3 className="mb-4 text-base font-semibold text-text">Education</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Degree</label>
            <input
              className={INPUT_CLASS}
              value={form.education.degree}
              onChange={(e) =>
                setForm({
                  ...form,
                  education: { ...form.education, degree: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Institution</label>
            <input
              className={INPUT_CLASS}
              value={form.education.school}
              onChange={(e) =>
                setForm({
                  ...form,
                  education: { ...form.education, school: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Location</label>
            <input
              className={INPUT_CLASS}
              value={form.education.location}
              onChange={(e) =>
                setForm({
                  ...form,
                  education: { ...form.education, location: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Duration</label>
            <input
              className={INPUT_CLASS}
              value={form.education.duration}
              onChange={(e) =>
                setForm({
                  ...form,
                  education: { ...form.education, duration: e.target.value },
                })
              }
            />
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-text">Certifications</h4>
            <button
              type="button"
              onClick={addCert}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add certification
            </button>
          </div>
          <div className="space-y-3">
            {form.certifications.map((cert, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-xl border border-border bg-bg p-3.5 sm:grid-cols-[1.4fr_1fr_0.9fr_auto]"
              >
                <input
                  placeholder="Certification title"
                  className={INPUT_CLASS}
                  value={cert.title || ""}
                  onChange={(e) => updateCert(index, "title", e.target.value)}
                />
                <input
                  placeholder="Issuer"
                  className={INPUT_CLASS}
                  value={cert.issuer || ""}
                  onChange={(e) => updateCert(index, "issuer", e.target.value)}
                />
                <input
                  placeholder="Duration"
                  className={INPUT_CLASS}
                  value={cert.duration || ""}
                  onChange={(e) => updateCert(index, "duration", e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeCert(index)}
                  aria-label="Remove certification"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:border-danger hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            {form.certifications.length === 0 && (
              <p className="text-xs text-text-muted">No certifications added yet.</p>
            )}
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={saving} icon={Save} iconPosition="left">
          {saving ? "Saving…" : "Save Profile & Education"}
        </Button>
      </div>
    </form>
  );
}

const SECTION_META = {
  projects: {
    singular: "Project",
    emptyForm: () => ({
      title: "",
      slug: "",
      tagline: "",
      description: "",
      status: "Completed",
      duration: "",
      featured: false,
      overview: "",
      stackText: "",
      featuresText: "",
      images: [],
      github: "",
      demo: "",
      order: 0,
      published: true,
    }),
    fromItem: (item) => ({
      title: item.title || "",
      slug: item.slug || item.id || "",
      tagline: item.tagline || "",
      description: item.description || "",
      status: item.status || "Completed",
      duration: item.duration || "",
      featured: Boolean(item.featured),
      overview: item.overview || "",
      stackText: (item.stack || []).join(", "),
      featuresText: (item.features || []).join("\n"),
      images: Array.isArray(item.images) ? [...item.images] : [],
      github: item.github || "",
      demo: item.demo || "",
      order: Number(item.order) || 0,
      published: item.published !== false,
    }),
    toPayload: (form, existingItem) => ({
      title: form.title,
      slug: form.slug,
      tagline: form.tagline,
      description: form.description || form.tagline,
      status: form.status,
      duration: form.duration,
      featured: Boolean(form.featured),
      overview: form.overview,
      problem: existingItem?.problem || "",
      solution: existingItem?.solution || "",
      contribution: existingItem?.contribution || "",
      stack: commaToArray(form.stackText),
      features: linesToArray(form.featuresText),
      statusSteps: existingItem?.statusSteps || [],
      images: Array.isArray(form.images)
        ? form.images.map((s) => String(s || "").trim()).filter(Boolean)
        : [],
      github: form.github,
      demo: form.demo,
      order: Number(form.order) || 0,
      published: Boolean(form.published),
    }),
  },
  experience: {
    singular: "Experience Role",
    emptyForm: () => ({
      company: "",
      role: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      duration: "",
      durationShort: "",
      type: "Full-Time",
      location: "",
      stackText: "",
      projects: [createEmptyProject()],
      order: 0,
      published: true,
    }),
    fromItem: (item) => {
      const parsed = parseDurationString(item.duration);
      const isCurrent =
        typeof item.isCurrent === "boolean" ? item.isCurrent : parsed.isCurrent;
      const startDate = item.startDate || parsed.startDate || "";
      const endDate = isCurrent ? "" : item.endDate || parsed.endDate || "";
      return {
        company: item.company || "",
        role: item.role || "",
        startDate,
        endDate,
        isCurrent,
        duration: item.duration || "",
        durationShort: item.durationShort || "",
        type: item.type || "Full-Time",
        location: item.location || "",
        stackText: (item.stack || []).join(", "),
        projects: normalizeProjectsForEditor(item),
        order: Number(item.order) || 0,
        published: item.published !== false,
      };
    },
    toPayload: (form) => {
      const cleanedProjects = (Array.isArray(form.projects) ? form.projects : [])
        .map((project, index) => ({
          id: project.id || `proj-${index + 1}`,
          name: String(project.name || "").trim(),
          responsibilities: (Array.isArray(project.responsibilities)
            ? project.responsibilities
            : []
          )
            .map((r) => String(r || "").trim())
            .filter(Boolean),
        }))
        .filter((project) => project.name || project.responsibilities.length > 0);

      const flattenedBullets = cleanedProjects
        .flatMap((project) => project.responsibilities)
        .slice(0, 30);

      const startDate = String(form.startDate || "").trim();
      const isCurrent = Boolean(form.isCurrent);
      const endDate = isCurrent ? "" : String(form.endDate || "").trim();
      const hasStructuredDates = Boolean(startDate || endDate || isCurrent);
      const duration = hasStructuredDates
        ? formatExperienceDuration({
            startDate,
            endDate,
            isCurrent,
            fallback: form.duration,
          })
        : form.duration;
      const durationShort = hasStructuredDates
        ? calculateDurationShort({ startDate, endDate, isCurrent }) ||
          form.durationShort
        : form.durationShort;

      return {
        company: form.company,
        role: form.role,
        startDate,
        endDate,
        isCurrent,
        duration,
        durationShort,
        type: form.type,
        location: form.location,
        stack: commaToArray(form.stackText),
        projects: cleanedProjects,
        bullets: flattenedBullets,
        order: Number(form.order) || 0,
        published: Boolean(form.published),
      };
    },
  },
  skills: {
    singular: "Skill Group",
    emptyForm: () => ({
      category: "",
      icon: "Code2",
      skillsText: "",
      order: 0,
      published: true,
    }),
    fromItem: (item) => ({
      category: item.category || "",
      icon: item.icon || "Code2",
      skillsText: (item.skills || []).join(", "),
      order: Number(item.order) || 0,
      published: item.published !== false,
    }),
    toPayload: (form) => ({
      category: form.category,
      icon: form.icon,
      skills: commaToArray(form.skillsText),
      order: Number(form.order) || 0,
      published: Boolean(form.published),
    }),
  },
  tech: {
    singular: "Tech Layer",
    emptyForm: () => ({
      layer: "",
      itemsText: "",
      order: 0,
      published: true,
    }),
    fromItem: (item) => ({
      layer: item.layer || "",
      itemsText: (item.items || []).join(", "),
      order: Number(item.order) || 0,
      published: item.published !== false,
    }),
    toPayload: (form) => ({
      layer: form.layer,
      items: commaToArray(form.itemsText),
      order: Number(form.order) || 0,
      published: Boolean(form.published),
    }),
  },
};

export function CollectionEditor({
  section,
  items,
  previewUrls,
  onUploadFile,
  onCreate,
  onUpdate,
  onDelete,
  saving,
}) {
  const meta = SECTION_META[section];
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(() => meta.emptyForm());
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [replacingIndex, setReplacingIndex] = useState(null);
  const [imageError, setImageError] = useState("");
  const [dateError, setDateError] = useState("");
  const addImageInputRef = useRef(null);
  const replaceImageInputRef = useRef(null);

  useEffect(() => {
    setEditingItem(null);
    setConfirmDeleteId(null);
    setImageError("");
    setDateError("");
    setForm(meta.emptyForm());
  }, [section, meta]);

  function openNew() {
    setEditingItem({});
    setImageError("");
    setDateError("");
    setForm({ ...meta.emptyForm(), order: items.length });
    setConfirmDeleteId(null);
  }

  function openEdit(item) {
    setEditingItem(item);
    setImageError("");
    setDateError("");
    setForm(meta.fromItem(item));
    setConfirmDeleteId(null);
  }

  function closeEditor() {
    setEditingItem(null);
    setImageError("");
    setDateError("");
    setForm(meta.emptyForm());
  }

  async function validateAndUploadProjectImage(file) {
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type) && !/\.(png|jpe?g|webp)$/i.test(file.name)) {
      throw new Error("Please select a PNG, JPG, or WebP image.");
    }
    if (file.size > 4 * 1024 * 1024) {
      throw new Error("Each image must be 4 MB or smaller.");
    }
    return onUploadFile(file, "project-image");
  }

  async function handleAddImages(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    setImageError("");
    const current = Array.isArray(form.images) ? form.images : [];
    if (current.length + files.length > 12) {
      setImageError("You can attach up to 12 images per project.");
      return;
    }

    setUploadingImage(true);
    try {
      const added = [];
      for (const file of files) {
        const uploaded = await validateAndUploadProjectImage(file);
        if (uploaded?.url) {
          added.push(uploaded.url);
        }
      }
      if (added.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...(prev.images || []), ...added],
        }));
      }
    } catch (err) {
      setImageError(err?.message || "Failed to upload project image.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleReplaceImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    const targetIdx = replacingIndex;
    setReplacingIndex(null);
    if (!file || targetIdx === null || targetIdx === undefined) return;

    setImageError("");
    setUploadingImage(true);
    try {
      const uploaded = await validateAndUploadProjectImage(file);
      if (uploaded?.url) {
        setForm((prev) => ({
          ...prev,
          images: (prev.images || []).map((url, idx) =>
            idx === targetIdx ? uploaded.url : url
          ),
        }));
      }
    } catch (err) {
      setImageError(err?.message || "Failed to replace project image.");
    } finally {
      setUploadingImage(false);
    }
  }

  function handleRemoveImage(index) {
    setForm((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, idx) => idx !== index),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (section === "experience") {
      const validationMsg = validateExperienceDates({
        startDate: form.startDate,
        endDate: form.endDate,
        isCurrent: form.isCurrent,
      });
      if (validationMsg) {
        setDateError(validationMsg);
        return;
      }
      setDateError("");
    }
    const payload = meta.toPayload(form, editingItem);
    const ok = editingItem?.id
      ? await onUpdate(section, editingItem.id, payload)
      : await onCreate(section, payload);
    if (ok) {
      closeEditor();
    }
  }

  async function handleTogglePublished(item) {
    const payload = meta.toPayload(
      { ...meta.fromItem(item), published: !item.published },
      item
    );
    await onUpdate(section, item.id, payload);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">
          {items.length} {meta.singular.toLowerCase()}
          {items.length === 1 ? "" : "s"} in Firestore
        </p>
        <Button onClick={openNew} icon={Plus} iconPosition="left" className="py-2 px-4 text-xs">
          Add {meta.singular}
        </Button>
      </div>

      {editingItem && (
        <Card hover={false} className="border-accent/40 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-text">
              {editingItem.id ? `Edit ${meta.singular}` : `New ${meta.singular}`}
            </h3>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Close editor"
              className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-secondary hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {section === "projects" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Project Title *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug (URL/ID)</label>
                  <input
                    className={INPUT_CLASS}
                    placeholder="auto-generated if empty"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Tagline *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Status</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Duration</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Overview / Summary</label>
                  <textarea
                    rows={3}
                    className={INPUT_CLASS}
                    value={form.overview}
                    onChange={(e) => setForm({ ...form, overview: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Tech Stack (comma-separated)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.stackText}
                    onChange={(e) => setForm({ ...form, stackText: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Key Features (one per line)</label>
                  <textarea
                    rows={3}
                    className={INPUT_CLASS}
                    value={form.featuresText}
                    onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>GitHub URL</label>
                  <input
                    type="url"
                    className={INPUT_CLASS}
                    value={form.github}
                    onChange={(e) => setForm({ ...form, github: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Live Demo URL</label>
                  <input
                    type="url"
                    className={INPUT_CLASS}
                    value={form.demo}
                    onChange={(e) => setForm({ ...form, demo: e.target.value })}
                  />
                </div>

                {/* Project Images Upload Manager */}
                <div className="sm:col-span-2 rounded-xl border border-border bg-bg p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-text">Project Images</p>
                      <p className="text-[11px] text-text-muted">
                        Upload PNG, JPG, or WebP (max 4 MB each). The first image appears as the project card cover.
                      </p>
                    </div>
                    <input
                      ref={addImageInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      onChange={handleAddImages}
                      className="hidden"
                    />
                    <input
                      ref={replaceImageInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleReplaceImage}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => addImageInputRef.current?.click()}
                      disabled={uploadingImage || saving}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-text px-3 py-1.5 text-xs font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {uploadingImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{uploadingImage ? "Uploading…" : "Upload Image"}</span>
                    </button>
                  </div>

                  {imageError && (
                    <p role="alert" className="mb-3 text-xs text-danger">
                      {imageError}
                    </p>
                  )}

                  {(form.images || []).length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                      {form.images.map((imgUrl, idx) => {
                        const previewSrc = resolvePreviewUrl(imgUrl, previewUrls);
                        return (
                          <div
                            key={`${imgUrl}-${idx}`}
                            className="overflow-hidden rounded-xl border border-border bg-card"
                          >
                            <div className="relative aspect-video bg-bg-secondary">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={previewSrc}
                                alt={`Project preview ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                              {idx === 0 && (
                                <span className="absolute left-2 top-2 rounded-md bg-bg/95 px-2 py-0.5 text-[11px] font-medium text-text border border-border">
                                  Cover
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-2 p-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setReplacingIndex(idx);
                                  replaceImageInputRef.current?.click();
                                }}
                                disabled={uploadingImage || saving}
                                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                              >
                                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                                <span>Replace</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(idx)}
                                disabled={uploadingImage || saving}
                                aria-label={`Remove image ${idx + 1}`}
                                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-text-muted transition-colors hover:border-danger hover:text-danger disabled:opacity-50"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-text-muted">
                      No images attached yet. Upload one to display on this project card.
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    Featured project
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    Published
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-text-secondary">Order</label>
                    <input
                      type="number"
                      className="w-20 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-text"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {section === "experience" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Company *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Role *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Start Date *</label>
                  <input
                    type="month"
                    required
                    className={INPUT_CLASS}
                    value={form.startDate || ""}
                    onChange={(e) => {
                      setDateError("");
                      setForm({ ...form, startDate: e.target.value });
                    }}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    {form.isCurrent ? "End Date" : "End Date *"}
                  </label>
                  {form.isCurrent ? (
                    <input
                      type="text"
                      disabled
                      value="Present"
                      aria-label="End Date (Currently Working Here)"
                      className={`${INPUT_CLASS} cursor-not-allowed bg-bg-secondary text-text-muted opacity-80`}
                    />
                  ) : (
                    <input
                      type="month"
                      required
                      min={form.startDate || undefined}
                      className={INPUT_CLASS}
                      value={form.endDate || ""}
                      onChange={(e) => {
                        setDateError("");
                        setForm({ ...form, endDate: e.target.value });
                      }}
                    />
                  )}
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={Boolean(form.isCurrent)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setDateError("");
                          setForm({
                            ...form,
                            isCurrent: checked,
                            endDate: checked ? "" : form.endDate,
                          });
                        }}
                        className="h-4 w-4 accent-[var(--color-accent)]"
                      />
                      Currently Working Here
                    </label>
                    {form.startDate &&
                      (form.isCurrent ||
                        (form.endDate && form.endDate >= form.startDate)) && (
                        <p className="text-xs text-text-muted">
                          Display:{" "}
                          <span className="font-medium text-text-secondary">
                            {[
                              formatExperienceDuration({
                                startDate: form.startDate,
                                endDate: form.endDate,
                                isCurrent: form.isCurrent,
                              }),
                              calculateDurationShort({
                                startDate: form.startDate,
                                endDate: form.endDate,
                                isCurrent: form.isCurrent,
                              }),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </p>
                      )}
                  </div>
                  {dateError && (
                    <p role="alert" className="text-xs text-danger">
                      {dateError}
                    </p>
                  )}
                </div>
                <div>
                  <label className={LABEL_CLASS}>Location</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Employment Type</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Tech Stack (comma-separated)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.stackText}
                    onChange={(e) => setForm({ ...form, stackText: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-border">
                  <ExperienceProjectsEditor
                    key={editingItem?.id || "new-experience"}
                    projects={form.projects}
                    onChange={(projects) => setForm({ ...form, projects })}
                  />
                </div>
                <div className="flex items-center gap-6 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    Published
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-text-secondary">Order</label>
                    <input
                      type="number"
                      className="w-20 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-text"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {section === "skills" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Category Name *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Icon</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  >
                    <option value="Code2">Code</option>
                    <option value="Server">Server</option>
                    <option value="Database">Database</option>
                    <option value="Cloud">Cloud</option>
                    <option value="Wrench">Wrench</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Skills (comma-separated) *</label>
                  <textarea
                    required
                    rows={3}
                    className={INPUT_CLASS}
                    value={form.skillsText}
                    onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-6 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    Published
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-text-secondary">Order</label>
                    <input
                      type="number"
                      className="w-20 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-text"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {section === "tech" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Layer Name *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.layer}
                    onChange={(e) => setForm({ ...form, layer: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Items (comma-separated) *</label>
                  <input
                    required
                    className={INPUT_CLASS}
                    value={form.itemsText}
                    onChange={(e) => setForm({ ...form, itemsText: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-6 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    Published
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-text-secondary">Order</label>
                    <input
                      type="number"
                      className="w-20 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-text"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-border pt-4">
              <Button variant="ghost" onClick={closeEditor} className="py-2 px-4 text-xs">
                Cancel
              </Button>
              <Button
                type="submit"
                loading={saving}
                disabled={uploadingImage || saving}
                icon={Save}
                iconPosition="left"
                className="py-2 px-5 text-xs"
              >
                {saving ? "Saving…" : editingItem.id ? "Save Changes" : `Create ${meta.singular}`}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const title = item.title || item.company || item.category || item.layer || item.id;
          const subtitle =
            item.tagline ||
            item.role ||
            (Array.isArray(item.skills) ? item.skills.join(", ") : "") ||
            (Array.isArray(item.items) ? item.items.join(", ") : "");
          const formattedExpDuration =
            section === "experience"
              ? formatExperienceDuration({
                  startDate: item.startDate,
                  endDate: item.endDate,
                  isCurrent: item.isCurrent,
                  fallback: item.duration,
                })
              : "";
          const experienceSubtitle =
            section === "experience"
              ? [
                  item.role,
                  formattedExpDuration,
                  Array.isArray(item.projects) && item.projects.length > 0
                    ? `${item.projects.length} ${item.projects.length === 1 ? "project" : "projects"}`
                    : Array.isArray(item.bullets) && item.bullets.length > 0
                    ? `${item.bullets.length} ${item.bullets.length === 1 ? "responsibility" : "responsibilities"}`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")
              : subtitle;
          const isConfirming = confirmDeleteId === item.id;
          const thumbSrc =
            section === "projects" && item.images?.[0]
              ? resolvePreviewUrl(item.images[0], previewUrls)
              : "";

          return (
            <Card key={item.id} hover={false} className="p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5 min-w-0">
                  {section === "projects" && thumbSrc && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={thumbSrc}
                      alt=""
                      className="hidden h-14 w-24 shrink-0 rounded-lg border border-border object-cover sm:block"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h4 className="font-display font-semibold tracking-tight text-text">{title}</h4>
                      <StatusBadge published={item.published !== false} />
                      {item.featured && (
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-accent">
                          <Star className="h-3 w-3" aria-hidden="true" />
                          Featured
                        </span>
                      )}
                    </div>
                    {experienceSubtitle && (
                      <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
                        {experienceSubtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(item)}
                    disabled={saving}
                    title={item.published !== false ? "Move to draft" : "Publish"}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    {item.published !== false ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{item.published !== false ? "Unpublish" : "Publish"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDelete(section, item.id);
                          setConfirmDeleteId(null);
                        }}
                        disabled={saving}
                        className="rounded-lg bg-danger px-2.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-border px-2 py-1.5 text-xs text-text-muted hover:text-text"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Delete ${title}`}
                      className="rounded-lg border border-border p-1.5 text-text-muted transition-colors hover:border-danger hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}

        {items.length === 0 && (
          <Card hover={false} className="p-8 text-center">
            <p className="text-sm text-text-secondary">
              No {meta.singular.toLowerCase()} records yet. Add one above or seed your initial portfolio data.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
