const SURFACES = {
  default: "bg-card border-border",
  secondary: "bg-bg-secondary border-border",
  flat: "bg-transparent border-border",
};

const Card = ({
  children,
  className = "",
  hover = true,
  surface = "default",
  ...props
}) => {
  const surfaceClasses = SURFACES[surface] || SURFACES.default;
  const shadowClasses =
    surface === "default" ? "shadow-[var(--shadow-card)]" : "";
  const hoverClasses = hover
    ? "transition-[border-color,box-shadow,background-color] duration-200 ease-[var(--ease-editorial)] hover:border-border-strong hover:shadow-[var(--shadow-elevated)]"
    : "";

  return (
    <div
      className={`rounded-xl border ${surfaceClasses} ${shadowClasses} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
