const SURFACES = {
  default: "",
  secondary: "bg-bg-secondary",
  studio: "bg-studio text-studio-text",
};

const SectionWrapper = ({
  id,
  className = "",
  bordered = true,
  surface = "default",
  children,
}) => {
  const surfaceClass = SURFACES[surface] || "";

  return (
    <section
      id={id}
      className={`w-full px-5 sm:px-8 lg:px-12 py-20 sm:py-24 lg:py-28 scroll-mt-20 ${
        bordered ? "border-t border-border" : ""
      } ${surfaceClass} ${className}`}
    >
      <div className="editorial-container">{children}</div>
    </section>
  );
};

export default SectionWrapper;
