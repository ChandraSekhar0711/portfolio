import * as motion from "motion/react-client";
import { fadeUp, viewportOnce } from "@/app/lib/motion";

const SectionHeading = ({ eyebrow, title, subtitle, align = "left", index }) => {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left mx-0";

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      className={`mb-12 max-w-2xl ${alignment}`}
    >
      {(index || eyebrow) && (
        <p className="mb-3 flex items-center gap-2 text-sm font-medium text-accent">
          {index && (
            <span className="font-mono tabular-nums text-text-muted">{index}</span>
          )}
          {index && eyebrow && (
            <span aria-hidden="true" className="text-border-strong">
              /
            </span>
          )}
          {eyebrow && <span>{eyebrow}</span>}
        </p>
      )}
      <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12] text-text">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3.5 text-base text-text-secondary leading-relaxed max-w-[62ch]">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};

export default SectionHeading;
