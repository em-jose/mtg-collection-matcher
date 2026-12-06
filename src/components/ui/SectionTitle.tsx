import type { ReactNode } from "react";

interface SectionTitleProps {
  /** Engraved caption above the title (tracked capitals) */
  eyebrow: string;
  title: ReactNode;
  as?: "h2" | "h3";
  id?: string;
  /** Content aligned to the right of the title (stats, actions) */
  aside?: ReactNode;
  className?: string;
}

/** Engraved caption + Marcellus title, with an optional right-hand slot */
export function SectionTitle({
  eyebrow,
  title,
  as: Heading = "h3",
  id,
  aside,
  className = "",
}: SectionTitleProps) {
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-x-4 gap-y-3 ${className}`}
    >
      <div className="min-w-0">
        <p className="engraved text-brass">{eyebrow}</p>
        <Heading id={id} className="font-display text-2xl text-ivory">
          {title}
        </Heading>
      </div>
      {aside}
    </div>
  );
}
