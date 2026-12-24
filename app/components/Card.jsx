const Card = ({ as: Tag = "div", hover = false, className = "", children, ...props }) => {
  return (
    <Tag
      className={`bg-card border border-border rounded-xl ${
        hover
          ? "transition-colors duration-200 hover:border-border-strong hover:bg-card-elevated"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
};

export default Card;
