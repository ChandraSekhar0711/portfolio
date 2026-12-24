import * as motion from "motion/react-client";
import { fadeUp, stagger } from "@/app/lib/motion";

function toKey(label) {
  return String(label || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .split("_")[0];
}

function cleanSkill(raw) {
  return String(raw || "").replace(/\s*\(.*?\)\s*/g, "").trim();
}

function buildLines({ profile, skillGroups, experience, certifications }) {
  const lines = [];

  if (profile?.role || profile?.altRole) {
    lines.push({
      key: "role",
      kind: "string",
      values: [profile.altRole || profile.role],
    });
  }

  if (profile?.location) {
    lines.push({
      key: "location",
      kind: "string",
      values: [profile.location],
    });
  }

  if (Array.isArray(skillGroups)) {
    for (const group of skillGroups.slice(0, 3)) {
      const items = (group?.skills || [])
        .map(cleanSkill)
        .filter(Boolean)
        .slice(0, 3);
      if (!items.length) continue;
      lines.push({
        key: toKey(group.category) || "stack",
        kind: "array",
        values: items,
      });
    }
  }

  const currentCompany = Array.isArray(experience) && experience[0]?.company;
  if (currentCompany) {
    lines.push({
      key: "current",
      kind: "string",
      values: [currentCompany],
    });
  }

  const certTitle = Array.isArray(certifications) && certifications[0]?.title;
  if (certTitle && lines.length < 6) {
    lines.push({
      key: "certified",
      kind: "string",
      values: [certTitle.replace(/\s*[–—-]\s*Associate/i, "").trim()],
    });
  }

  return lines.map((line, idx) => ({
    ...line,
    num: String(idx + 1).padStart(2, "0"),
  }));
}

const HeroCode = ({
  profile = {},
  skillGroups = [],
  experience = [],
  certifications = [],
}) => {
  const lines = buildLines({ profile, skillGroups, experience, certifications });

  const footerItems = [];
  if (Array.isArray(skillGroups)) {
    for (const group of skillGroups.slice(0, 3)) {
      const first = cleanSkill(group?.skills?.[0]);
      if (first && !footerItems.includes(first)) footerItems.push(first);
    }
  }
  const footerSummary =
    footerItems.join(" · ") || profile.location || "Portfolio Profile";

  return (
    <motion.div
      variants={stagger(0.045, 0.12)}
      initial="hidden"
      animate="show"
      className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-studio-border bg-studio font-mono text-[12.5px] sm:text-[13px] text-studio-text shadow-[var(--shadow-elevated)]"
    >
      <div className="flex items-center justify-between border-b border-studio-border bg-studio-elevated px-5 py-3 text-[11.5px] text-studio-muted">
        <span className="font-medium text-studio-text">profile.config.ts</span>
        <span className="tracking-[0.04em]">spec</span>
      </div>

      <div className="flex-1 px-5 py-6 sm:px-6 sm:py-7 leading-[1.9] overflow-x-auto">
        <p className="text-studio-muted">
          <span className="text-studio-accent">export const</span>{" "}
          <span className="text-studio-text font-medium">engineer</span>{" "}
          <span className="text-studio-muted">=</span> {"{"}
        </p>

        <div className="my-2.5 space-y-1 pl-1">
          {lines.map((line) => (
            <motion.div
              key={`${line.num}-${line.key}`}
              variants={fadeUp}
              className="grid grid-cols-[1.5rem_auto] gap-3 whitespace-nowrap"
            >
              <span className="select-none tabular-nums text-studio-muted/50 text-right">
                {line.num}
              </span>
              <p className="text-studio-muted">
                <span className="text-studio-text">{line.key}</span>
                <span>: </span>
                {line.kind === "string" ? (
                  <span className="text-studio-accent">
                    &quot;{line.values[0]}&quot;
                  </span>
                ) : (
                  <>
                    <span>[</span>
                    {line.values.map((val, i) => (
                      <span key={val}>
                        <span className="text-studio-accent">&quot;{val}&quot;</span>
                        {i < line.values.length - 1 && <span>, </span>}
                      </span>
                    ))}
                    <span>]</span>
                  </>
                )}
                <span>,</span>
              </p>
            </motion.div>
          ))}
        </div>

        <p className="text-studio-muted">{"};"}</p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-studio-border bg-studio-elevated px-5 py-3 text-[11px] text-studio-muted">
        <span className="truncate">{footerSummary}</span>
        {profile.yearsExperience ? (
          <span className="shrink-0 tabular-nums text-studio-text">
            {profile.yearsExperience}+ yrs
          </span>
        ) : (
          <span className="shrink-0">UTF-8</span>
        )}
      </div>
    </motion.div>
  );
};

export default HeroCode;
