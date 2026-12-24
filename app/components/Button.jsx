import Link from "next/link";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-accent text-accent-ink hover:bg-accent-hover active:opacity-90",
  secondary:
    "bg-text text-bg hover:opacity-90 active:opacity-80",
  outline:
    "border border-border-strong text-text hover:border-text hover:bg-bg-secondary",
  ghost:
    "text-text-secondary hover:text-text hover:bg-bg-secondary",
};

const SIZES = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-sm",
};

const Button = ({
  as,
  href,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = "right",
  className = "",
  children,
  ...props
}) => {
  const classes = `inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  const content = (
    <>
      {iconPosition === "left" && !loading && Icon && (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
          <span>{children}</span>
        </>
      ) : (
        <span>{children}</span>
      )}
      {iconPosition === "right" && !loading && Icon && (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
    </>
  );

  if (href && !disabled) {
    const isExternal = href.startsWith("http");
    const isFileApi = href.startsWith("/api/files/");
    const isDownload = Boolean(props.download);
    if (isExternal || isFileApi || isDownload) {
      return (
        <a
          href={href}
          target={isDownload ? undefined : "_blank"}
          rel={isDownload ? undefined : "noreferrer"}
          className={classes}
          {...props}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={props.type || "button"}
      disabled={disabled || loading}
      className={classes}
      {...props}
    >
      {content}
    </button>
  );
};

export default Button;
