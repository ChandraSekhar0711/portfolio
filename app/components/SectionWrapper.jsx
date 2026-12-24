const SectionWrapper = ({ id, className = "", bordered = true, children }) => {
  return (
    <section
      id={id}
      className={`w-full px-5 sm:px-8 lg:px-12 py-20 sm:py-28 scroll-mt-20 ${
        bordered ? "border-t border-border" : ""
      } ${className}`}
    >
      <div className="max-w-6xl mx-auto">{children}</div>
    </section>
  );
};

export default SectionWrapper;
