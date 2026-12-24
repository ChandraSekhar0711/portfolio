import { getAdminDb } from "./firebaseAdmin";
import { personal } from "../data/personal";
import { education, certifications } from "../data/education";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { skillGroups } from "../data/skills";
import { techEcosystem } from "../data/techEcosystem";
import {
  calculateDurationShort,
  formatExperienceDuration,
  isValidYearMonth,
  validateExperienceDates,
} from "../experienceDates";

export const PORTFOLIO_COLLECTIONS = Object.freeze({
  projects: "portfolio_projects",
  experience: "portfolio_experience",
  skills: "portfolio_skills",
  tech: "portfolio_tech",
});

export const PROFILE_COLLECTION = "portfolio";
export const PROFILE_DOC_ID = "profile";

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const ALLOWED_SKILL_ICONS = new Set(["Code2", "Server", "Database", "Cloud", "Wrench"]);
const ALLOWED_STEP_STATES = new Set(["done", "in-progress", "planned"]);

export function isValidDocId(id) {
  return typeof id === "string" && VALID_ID_REGEX.test(id);
}

export function slugifyId(input, fallback = "item") {
  const slug = String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return slug || `${fallback}-${Date.now()}`;
}

function sanitizeString(value, maxLen = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeUrl(value, maxLen = 300) {
  const url = sanitizeString(value, maxLen);
  if (!url) return "";
  if (url.startsWith("/api/files/")) {
    const cleanPath = url.split("?")[0];
    return /^\/api\/files\/[a-f0-9]{24,48}$/.test(cleanPath) ? cleanPath : "";
  }
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return url;
    }
    return "";
  } catch {
    return "";
  }
}

function sanitizeStringList(value, maxItems = 30, maxLen = 300) {
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
    ? value.split(/\r?\n|,/)
    : [];
  return list
    .map((item) => sanitizeString(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function sanitizeExperienceProjects(value, maxProjects = 15, maxResponsibilities = 25) {
  if (!Array.isArray(value)) return [];
  const results = [];
  for (let i = 0; i < Math.min(value.length, maxProjects); i += 1) {
    const raw = value[i];
    if (!raw || typeof raw !== "object") continue;
    const name = sanitizeString(raw.name, 120);
    const responsibilities = Array.isArray(raw.responsibilities)
      ? raw.responsibilities
          .map((entry) => sanitizeString(entry, 600))
          .filter(Boolean)
          .slice(0, maxResponsibilities)
      : [];
    if (!name && responsibilities.length === 0) continue;
    const rawId = sanitizeString(raw.id, 64);
    const id = isValidDocId(rawId) ? rawId : slugifyId(name || `project-${i + 1}`, `project-${i + 1}`);
    results.push({ id, name, responsibilities });
  }
  return results;
}

export function getDefaultPortfolioData() {
  return {
    profile: {
      name: personal.name,
      shortName: personal.shortName,
      role: personal.role,
      altRole: personal.altRole,
      email: personal.email,
      location: personal.location,
      yearsExperience: personal.yearsExperience,
      availability: personal.availability,
      resumeUrl: personal.resumeUrl,
      resumeFileName: "",
      resumeSize: 0,
      links: { ...personal.links },
      education: { ...education },
      certifications: certifications.map((c) => ({ ...c })),
      published: true,
    },
    projects: projects.map((p, index) => ({
      ...p,
      id: p.slug,
      order: index,
      published: true,
    })),
    experience: experience.map((e, index) => ({
      ...e,
      id: slugifyId(e.company, `exp-${index}`),
      order: index,
      published: true,
    })),
    skills: skillGroups.map((s, index) => ({
      ...s,
      id: slugifyId(s.category, `skill-${index}`),
      order: index,
      published: true,
    })),
    tech: techEcosystem.map((t, index) => ({
      ...t,
      id: slugifyId(t.layer, `tech-${index}`),
      order: index,
      published: true,
    })),
  };
}

export function validateProfilePayload(input) {
  const name = sanitizeString(input?.name, 120);
  const role = sanitizeString(input?.role, 120);
  if (!name || !role) {
    return { ok: false, error: "Name and role are required." };
  }

  const rawCerts = Array.isArray(input?.certifications) ? input.certifications : [];
  const certs = rawCerts
    .slice(0, 20)
    .map((c) => ({
      title: sanitizeString(c?.title, 160),
      issuer: sanitizeString(c?.issuer, 120),
      duration: sanitizeString(c?.duration, 80),
    }))
    .filter((c) => c.title);

  const data = {
    name,
    shortName: sanitizeString(input?.shortName || name, 80),
    role,
    altRole: sanitizeString(input?.altRole || role, 160),
    email: sanitizeString(input?.email, 254),
    location: sanitizeString(input?.location, 120),
    yearsExperience: Math.max(0, Math.min(80, Math.floor(sanitizeNumber(input?.yearsExperience, 0)))),
    availability: sanitizeString(input?.availability, 200),
    resumeUrl: sanitizeUrl(input?.resumeUrl, 300) || "/Thogiri_ChandraSekharRao.pdf",
    resumeFileName: sanitizeString(input?.resumeFileName, 120),
    resumeSize: Math.max(0, Math.floor(sanitizeNumber(input?.resumeSize, 0))),
    links: {
      github: sanitizeUrl(input?.links?.github, 300),
      linkedin: sanitizeUrl(input?.links?.linkedin, 300),
      leetcode: sanitizeUrl(input?.links?.leetcode, 300),
      portfolio: sanitizeUrl(input?.links?.portfolio, 300),
    },
    education: {
      degree: sanitizeString(input?.education?.degree, 160),
      school: sanitizeString(input?.education?.school, 160),
      location: sanitizeString(input?.education?.location, 120),
      duration: sanitizeString(input?.education?.duration, 80),
    },
    certifications: certs,
    published: input?.published !== false,
    updatedAt: new Date().toISOString(),
  };

  return { ok: true, data };
}

export function validateSectionPayload(section, input, existingId = "") {
  const now = new Date().toISOString();

  if (section === "projects") {
    const title = sanitizeString(input?.title, 120);
    const tagline = sanitizeString(input?.tagline, 300);
    const slug = slugifyId(input?.slug || existingId || title, "project");
    if (!title || !tagline) {
      return { ok: false, error: "Project title and tagline are required." };
    }
    if (!isValidDocId(slug)) {
      return { ok: false, error: "Project slug contains invalid characters." };
    }

    const rawSteps = Array.isArray(input?.statusSteps) ? input.statusSteps : [];
    const statusSteps = rawSteps
      .slice(0, 20)
      .map((s) => ({
        label: sanitizeString(s?.label, 80),
        state: ALLOWED_STEP_STATES.has(s?.state) ? s.state : "planned",
      }))
      .filter((s) => s.label);

    const images = sanitizeStringList(input?.images, 20, 300).filter(
      (img) => img.startsWith("/") || sanitizeUrl(img, 300)
    );

    return {
      ok: true,
      id: existingId && isValidDocId(existingId) ? existingId : slug,
      data: {
        slug,
        title,
        tagline,
        description: sanitizeString(input?.description || tagline, 1000),
        status: sanitizeString(input?.status || "Completed", 60),
        duration: sanitizeString(input?.duration, 80),
        featured: Boolean(input?.featured),
        overview: sanitizeString(input?.overview, 2000),
        problem: sanitizeString(input?.problem, 2000),
        solution: sanitizeString(input?.solution, 2000),
        contribution: sanitizeString(input?.contribution, 2000),
        features: sanitizeStringList(input?.features, 25, 300),
        stack: sanitizeStringList(input?.stack, 30, 80),
        statusSteps,
        github: sanitizeUrl(input?.github, 300),
        demo: sanitizeUrl(input?.demo, 300),
        images,
        order: sanitizeNumber(input?.order, 0),
        published: input?.published !== false,
        updatedAt: now,
      },
    };
  }

  if (section === "experience") {
    const company = sanitizeString(input?.company, 120);
    const role = sanitizeString(input?.role, 140);
    const rawStartDate = sanitizeString(input?.startDate, 7);
    const rawEndDate = sanitizeString(input?.endDate, 7);
    const hasStructuredDates = Boolean(
      rawStartDate || rawEndDate || typeof input?.isCurrent === "boolean"
    );
    const isCurrent = Boolean(input?.isCurrent);

    let startDate = "";
    let endDate = "";
    let duration = sanitizeString(input?.duration, 80);
    let durationShort = sanitizeString(input?.durationShort, 60);

    if (hasStructuredDates) {
      const dateError = validateExperienceDates({
        startDate: rawStartDate,
        endDate: rawEndDate,
        isCurrent,
      });
      if (dateError) {
        return { ok: false, error: dateError };
      }
      startDate = rawStartDate;
      endDate = isCurrent ? "" : rawEndDate;
      duration = formatExperienceDuration({
        startDate,
        endDate,
        isCurrent,
        fallback: duration,
      });
      durationShort = calculateDurationShort({ startDate, endDate, isCurrent }) || durationShort;
    } else {
      startDate = isValidYearMonth(rawStartDate) ? rawStartDate : "";
      endDate = isValidYearMonth(rawEndDate) ? rawEndDate : "";
    }

    if (!company || !role || !duration) {
      return { ok: false, error: "Company, role, and employment duration are required." };
    }
    const id = existingId && isValidDocId(existingId) ? existingId : slugifyId(company, "exp");
    const hasProjectsField = Array.isArray(input?.projects);
    const normalizedProjects = hasProjectsField
      ? sanitizeExperienceProjects(input.projects, 15, 25)
      : [];
    const flattenedFromProjects = normalizedProjects
      .flatMap((p) => p.responsibilities)
      .slice(0, 30);
    const rawBullets = Array.isArray(input?.bullets) || typeof input?.bullets === "string"
      ? sanitizeStringList(input.bullets, 30, 600)
      : [];
    const bullets =
      hasProjectsField && normalizedProjects.length > 0
        ? rawBullets.length > 0
          ? rawBullets
          : flattenedFromProjects
        : rawBullets;

    return {
      ok: true,
      id,
      data: {
        company,
        role,
        duration,
        durationShort,
        startDate,
        endDate,
        isCurrent,
        type: sanitizeString(input?.type || "Full-Time", 60),
        location: sanitizeString(input?.location, 120),
        stack: sanitizeStringList(input?.stack, 30, 80),
        bullets,
        projects: normalizedProjects,
        order: sanitizeNumber(input?.order, 0),
        published: input?.published !== false,
        updatedAt: now,
      },
    };
  }

  if (section === "skills") {
    const category = sanitizeString(input?.category, 80);
    const icon = ALLOWED_SKILL_ICONS.has(input?.icon) ? input.icon : "Code2";
    const skills = sanitizeStringList(input?.skills, 40, 100);
    if (!category || skills.length === 0) {
      return { ok: false, error: "Category and at least one skill are required." };
    }
    const id = existingId && isValidDocId(existingId) ? existingId : slugifyId(category, "skill");
    return {
      ok: true,
      id,
      data: {
        category,
        icon,
        skills,
        order: sanitizeNumber(input?.order, 0),
        published: input?.published !== false,
        updatedAt: now,
      },
    };
  }

  if (section === "tech") {
    const layer = sanitizeString(input?.layer, 80);
    const items = sanitizeStringList(input?.items, 30, 100);
    if (!layer || items.length === 0) {
      return { ok: false, error: "Layer name and at least one item are required." };
    }
    const id = existingId && isValidDocId(existingId) ? existingId : slugifyId(layer, "tech");
    return {
      ok: true,
      id,
      data: {
        layer,
        items,
        order: sanitizeNumber(input?.order, 0),
        published: input?.published !== false,
        updatedAt: now,
      },
    };
  }

  return { ok: false, error: "Unsupported portfolio section." };
}

function sortByOrder(items) {
  return [...items].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

export async function readAllPortfolioFromDb({ publishedOnly = false } = {}) {
  const db = getAdminDb();

  const [profileSnap, projectsSnap, experienceSnap, skillsSnap, techSnap] =
    await Promise.all([
      db.collection(PROFILE_COLLECTION).doc(PROFILE_DOC_ID).get(),
      db.collection(PORTFOLIO_COLLECTIONS.projects).get(),
      db.collection(PORTFOLIO_COLLECTIONS.experience).get(),
      db.collection(PORTFOLIO_COLLECTIONS.skills).get(),
      db.collection(PORTFOLIO_COLLECTIONS.tech).get(),
    ]);

  const mapDocs = (snap) => {
    const rows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const filtered = publishedOnly ? rows.filter((r) => r.published === true) : rows;
    return sortByOrder(filtered);
  };

  const profileData = profileSnap.exists ? profileSnap.data() : null;
  const profile =
    profileData && (!publishedOnly || profileData.published === true)
      ? profileData
      : null;

  const seeded = Boolean(
    profileSnap.exists ||
      !projectsSnap.empty ||
      !experienceSnap.empty ||
      !skillsSnap.empty ||
      !techSnap.empty
  );

  return {
    seeded,
    profile,
    projects: mapDocs(projectsSnap),
    experience: mapDocs(experienceSnap),
    skills: mapDocs(skillsSnap),
    tech: mapDocs(techSnap),
  };
}
