import type { ComponentPropsWithRef } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "quiet";
type ButtonSize = "sm" | "md" | "lg";

// React 19: `ref` is a regular prop, forwarded through the spread below
interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

// Engraved, tracked uppercase label shared by every variant
const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans font-medium uppercase tracking-engraved " +
  "transition-[background-position,background-color,color,box-shadow] duration-200 ease-vault cursor-pointer " +
  "disabled:cursor-not-allowed";

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-8 px-3 text-[0.6875rem]",
  md: "min-h-11 px-6 text-xs",
  lg: "min-h-13 px-8 text-[0.8125rem]",
};

/*
 * primary   → brushed brass plate with chamfered corners (filled, so the
 *             cut corners read as a machined plate, not a broken border)
 * secondary → square plaque framed by a double hairline
 * danger    → same frame as secondary in burgundy, oxide ink
 * quiet     → text-only action for low-emphasis controls
 *
 * Clip-path would also clip an outside focus outline, so clipped variants
 * draw their focus ring inside the plate.
 */
const variants: Record<ButtonVariant, string> = {
  primary:
    "notch-chamfer brass-plate enabled:hover:bg-top " +
    "focus-visible:shadow-[inset_0_0_0_2px_var(--color-obsidian-deep)] " +
    "disabled:bg-none disabled:bg-charcoal disabled:text-patina",
  secondary:
    "bg-obsidian text-ivory border border-brass-aged " +
    "shadow-[inset_0_0_0_3px_var(--color-obsidian),inset_0_0_0_4px_var(--color-brass-line)] " +
    "hover:bg-jade hover:text-brass-bright " +
    "disabled:text-patina disabled:border-brass-line disabled:hover:bg-obsidian",
  danger:
    "bg-transparent text-oxide border border-burgundy " +
    "shadow-[inset_0_0_0_3px_var(--color-obsidian),inset_0_0_0_4px_rgb(99_47_55/0.5)] " +
    "hover:bg-burgundy/40 hover:text-ivory",
  quiet:
    "bg-transparent text-ivory-veiled hover:text-brass-bright underline-offset-4 hover:underline",
};

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
