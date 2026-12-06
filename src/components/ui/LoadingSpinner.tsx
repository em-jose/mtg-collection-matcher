interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "w-4 h-4",
  md: "w-8 h-8",
  lg: "w-12 h-12",
};

/**
 * Vault combination dial: the graduated ring turns slowly beneath a fixed
 * brass index mark.
 */
export function LoadingSpinner({
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div className={`${sizes[size]} shrink-0 ${className}`} role="status">
      <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
        <circle
          cx="20"
          cy="21"
          r="17"
          fill="none"
          stroke="var(--color-brass-aged)"
          strokeWidth="1.5"
        />
        <g
          className="origin-[20px_21px] animate-[spin_2.4s_linear_infinite]"
          stroke="var(--color-brass)"
        >
          <circle
            cx="20"
            cy="21"
            r="12.5"
            fill="none"
            strokeWidth="3"
            strokeDasharray="1.2 3.7"
          />
          <line x1="20" y1="21" x2="20" y2="12" strokeWidth="1.5" />
        </g>
        <circle cx="20" cy="21" r="3" fill="var(--color-brass-bright)" />
        <path d="M20 4l-3-4h6z" fill="var(--color-brass-bright)" />
      </svg>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
