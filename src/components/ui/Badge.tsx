interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
}

// Engraved tag: square, hairline frame, ink matching its semantic material
const variants = {
  default: "text-ivory-veiled border-brass-line",
  success: "text-verdigris border-verdigris-deep",
  warning: "text-brass-bright border-brass-aged",
  danger: "text-oxide border-burgundy",
  info: "text-petrol-ink border-petrol",
};

export function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`figures inline-flex items-center border px-2 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.12em] ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
