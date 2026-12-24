import { NextResponse } from "next/server";
import {
  getDefaultPortfolioData,
  readAllPortfolioFromDb,
} from "../../lib/server/portfolioService";

export const dynamic = "force-dynamic";

export async function GET() {
  const defaults = getDefaultPortfolioData();

  try {
    const stored = await readAllPortfolioFromDb({ publishedOnly: true });

    const profile = stored.profile || defaults.profile;
    const projects = stored.projects.length > 0 ? stored.projects : defaults.projects;
    const experience =
      stored.experience.length > 0 ? stored.experience : defaults.experience;
    const skillGroups = stored.skills.length > 0 ? stored.skills : defaults.skills;
    const techEcosystem = stored.tech.length > 0 ? stored.tech : defaults.tech;
    const featuredProject = projects.find((p) => p.featured) || projects[0] || null;

    return NextResponse.json(
      {
        ok: true,
        source: stored.seeded ? "firestore" : "default",
        profile,
        education: profile.education || defaults.profile.education,
        certifications: Array.isArray(profile.certifications)
          ? profile.certifications
          : defaults.profile.certifications,
        experience,
        projects,
        featuredProject,
        skillGroups,
        techEcosystem,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (error) {
    console.error("public portfolio GET fallback:", error?.message || error);
    const featuredProject =
      defaults.projects.find((p) => p.featured) || defaults.projects[0] || null;

    return NextResponse.json({
      ok: true,
      source: "default",
      profile: defaults.profile,
      education: defaults.profile.education,
      certifications: defaults.profile.certifications,
      experience: defaults.experience,
      projects: defaults.projects,
      featuredProject,
      skillGroups: defaults.skills,
      techEcosystem: defaults.tech,
    });
  }
}
