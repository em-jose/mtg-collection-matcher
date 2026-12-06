import type { ElementType, HTMLAttributes, ReactNode } from "react";

interface PlaqueProps extends Omit<HTMLAttributes<HTMLElement>, "className"> {
  children: ReactNode;
  /** Element rendered as the outer frame */
  as?: ElementType;
  /** Classes for the outer brass frame (layout: margins, grid placement...) */
  className?: string;
  /** Classes for the inner marble surface (padding, spacing...) */
  contentClassName?: string;
  /** Draw the inner engraved hairline (desktop only) */
  engraved?: boolean;
}

/**
 * Marble plaque framed in aged brass.
 *
 * The 1px frame is the outer element's brass background showing around an
 * inner surface clipped with the same shape. Corners are stepped (ziggurat)
 * from md upwards and fall back to a simple chamfer on small screens.
 */
export function Plaque({
  children,
  as: Tag = "div",
  className = "",
  contentClassName = "p-5 sm:p-6",
  engraved = true,
  ...rest
}: PlaqueProps) {
  const notch = "notch-chamfer md:notch-step";
  const hairline = engraved
    ? "md:after:pointer-events-none md:after:absolute md:after:inset-[9px] md:after:border md:after:border-brass/15 md:after:content-['']"
    : "";

  return (
    <Tag className={`bg-brass-aged p-px ${notch} ${className}`} {...rest}>
      <div
        className={`relative h-full marble ${notch} ${hairline} ${contentClassName}`}
      >
        {children}
      </div>
    </Tag>
  );
}
