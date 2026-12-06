interface EmblemProps {
  className?: string;
  /** Accessible name; when omitted the emblem is treated as decorative */
  title?: string;
}

// Sunburst rays fanning out from the base of the tower
const RAYS: Array<[number, number]> = [
  [14, 58],
  [20, 38],
  [32, 22],
  [46, 13],
  [106, 58],
  [100, 38],
  [88, 22],
  [74, 13],
];

/**
 * House emblem: a setback tower pierced by a keyhole, under a sunburst,
 * inside a double ring. Original geometry, drawn in currentColor.
 */
export function Emblem({ className = "", title }: EmblemProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle
        cx="60"
        cy="60"
        r="57"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="60"
        cy="60"
        r="51"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
      />
      <g stroke="currentColor" strokeWidth="0.9" opacity="0.75">
        {RAYS.map(([x, y]) => (
          <line key={`${x}-${y}`} x1="60" y1="86" x2={x} y2={y} />
        ))}
      </g>
      {/* Stepped tower with keyhole cut-out (evenodd) */}
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M34 90V76h6V64h8V50h6V34h12v16h6v14h8v12h6v14zM60 56a6 6 0 0 0-3 11.2L55 78h10l-2-10.8A6 6 0 0 0 60 56z"
      />
      <rect x="58.5" y="16" width="3" height="18" fill="currentColor" />
      <path d="M30 96h60M38 101h44" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
