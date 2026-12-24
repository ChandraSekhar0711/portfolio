import * as motion from "motion/react-client";
import { fadeUp, stagger } from "@/app/lib/motion";

const CODE_LINES = [
  { num: "01", key: "role", value: '"Frontend & Full-Stack Engineer"' },
  { num: "02", key: "frontend", value: '["React.js", "Next.js", "JavaScript"]' },
  { num: "03", key: "backend", value: '["Node.js", "Python", "REST APIs"]' },
  { num: "04", key: "cloud", value: '["AWS (EC2, S3, Lambda)"]' },
  { num: "05", key: "delivery", value: '["Docker", "CI/CD", "Splunk"]' },
  { num: "06", key: "focus", value: '["Reliability", "Clean Architecture"]' },
];

const HeroCode = () => {
  return (
    <motion.div
      variants={stagger(0.05, 0.15)}
      initial="hidden"
      animate="show"
      className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-card font-mono text-[13px] shadow-card"
    >
      <div className="flex items-center justify-between border-b border-border bg-bg-secondary px-5 py-3 text-xs text-text-muted">
        <span>engineer.config.ts</span>
        <span>TypeScript</span>
      </div>

      <div className="flex-1 p-5 sm:p-6 leading-7 overflow-x-auto">
        <p className="text-text-muted">
          <span className="text-accent font-medium">export const</span>{" "}
          <span className="text-text">profile</span> = {"{"}
        </p>

        <div className="my-1.5 space-y-0.5">
          {CODE_LINES.map((line) => (
            <motion.div
              key={line.key}
              variants={fadeUp}
              className="grid grid-cols-[1.75rem_auto] gap-3 whitespace-nowrap"
            >
              <span className="select-none tabular-nums text-text-muted/60 text-right">
                {line.num}
              </span>
              <p className="text-text-secondary">
                <span className="text-text">{line.key}</span>
                <span className="text-text-muted">:</span>{" "}
                <span className="text-accent">{line.value}</span>
                <span className="text-text-muted">,</span>
              </p>
            </motion.div>
          ))}
        </div>

        <p className="text-text-muted">{"};"}</p>
      </div>

      <div className="flex items-center justify-between border-t border-border px-5 py-2.5 text-[11px] text-text-muted tabular-nums">
        <span>Production systems · Full-stack UI</span>
        <span>UTF-8</span>
      </div>
    </motion.div>
  );
};

export default HeroCode;
