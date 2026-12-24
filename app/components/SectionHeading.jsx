import * as motion from "motion/react-client";
import { fadeUp, viewportOnce } from "@/app/lib/motion";

const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  align = "left",
  index,
  action,
}) => {
  const isCentered = align === "center";
  const alignment = isCentered ? "text-center mx-auto" : "text-left";

  const headingContent = (
    <div className={`max-w-2xl ${alignment}`}>
      {(index || eyebrow) && (
        <div
          className={`mb-4 flex items-center gap-3 ${
            isCentered ? "justify-center" : "justify-start"
          }`}
        >
          {index && (
            <span className="font-mono text-xs font-medium tabular-nums text-accent">
              {index}
            </span>
          )}
          {index && eyebrow && (
            <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
          )}
          {eyebrow && (
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-text-secondary">
              {eyebrow}
            </span>
          )}
        </div>
      )}
      <h2 className="editorial-h2 text-text">{title}</h2>
      {subtitle && (
        <p className="mt-4 text-[15px] sm:text-base text-text-secondary leading-[1.65] max-w-[60ch]">
          {subtitle}
        </p>
      )}
    </div>
  );

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      className={`mb-12 sm:mb-14 ${
        action && !isCentered
          ? "flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          : ""
      }`}
    >
      {headingContent}
      {action && !isCentered && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
};

export default SectionHeading;
