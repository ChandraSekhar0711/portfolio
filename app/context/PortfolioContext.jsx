"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { personal as defaultPersonal } from "../lib/data/personal";
import {
  education as defaultEducation,
  certifications as defaultCertifications,
} from "../lib/data/education";
import { experience as defaultExperience } from "../lib/data/experience";
import { projects as defaultProjects } from "../lib/data/projects";
import { skillGroups as defaultSkillGroups } from "../lib/data/skills";
import { techEcosystem as defaultTechEcosystem } from "../lib/data/techEcosystem";

const PortfolioContext = createContext(null);

const INITIAL_STATE = {
  profile: {
    ...defaultPersonal,
    education: defaultEducation,
    certifications: defaultCertifications,
    published: true,
  },
  education: defaultEducation,
  certifications: defaultCertifications,
  experience: defaultExperience,
  projects: defaultProjects,
  featuredProject:
    defaultProjects.find((p) => p.featured) || defaultProjects[0] || null,
  skillGroups: defaultSkillGroups,
  techEcosystem: defaultTechEcosystem,
  source: "default",
};

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(INITIAL_STATE);

  const refreshPortfolio = useCallback(async () => {
    try {
      const response = await fetch("/api/portfolio", { cache: "no-store" });
      if (!response.ok) return;
      const json = await response.json();
      if (!json?.ok) return;

      setData({
        profile: json.profile || INITIAL_STATE.profile,
        education: json.education || INITIAL_STATE.education,
        certifications: Array.isArray(json.certifications)
          ? json.certifications
          : INITIAL_STATE.certifications,
        experience: Array.isArray(json.experience)
          ? json.experience
          : INITIAL_STATE.experience,
        projects: Array.isArray(json.projects)
          ? json.projects
          : INITIAL_STATE.projects,
        featuredProject: json.featuredProject ?? null,
        skillGroups: Array.isArray(json.skillGroups)
          ? json.skillGroups
          : INITIAL_STATE.skillGroups,
        techEcosystem: Array.isArray(json.techEcosystem)
          ? json.techEcosystem
          : INITIAL_STATE.techEcosystem,
        source: json.source || "default",
      });
    } catch {
      // Keep safe default portfolio content visible if fetch fails
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  const value = useMemo(
    () => ({
      ...data,
      refreshPortfolio,
    }),
    [data, refreshPortfolio]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    return {
      ...INITIAL_STATE,
      refreshPortfolio: async () => {},
    };
  }
  return ctx;
}
