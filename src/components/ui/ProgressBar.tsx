interface ProgressBarProps {
  percentage: number;
  className?: string;
  /** Accessible name, e.g. the deck name */
  label?: string;
}

// Two-tone metal fills: verdigris (complete), brass (in progress), oxide (far)
const fills = {
  high: "bg-linear-to-b from-[#a4cdbb] to-[#5f8f7b]",
  mid: "bg-linear-to-b from-brass-bright to-brass",
  low: "bg-linear-to-b from-[#b8737a] to-burgundy",
};

// Engraved tick marks at 25 / 50 / 75 %, like a floor indicator dial
const ticks = {
  backgroundImage:
    "repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), var(--color-brass-line) calc(25% - 1px) 25%)",
};

/**
 * Square brass-framed gauge. The value is never conveyed by colour alone:
 * the surrounding UI always prints the percentage.
 */
export function ProgressBar({
  percentage,
  className = "",
  label = "Completion",
}: ProgressBarProps) {
  const value = Math.max(0, Math.min(percentage, 100));
  const tone = value >= 80 ? "high" : value >= 50 ? "mid" : "low";

  return (
    <div
      className={`relative h-3.5 w-full border border-brass-aged bg-obsidian-deep ${className}`}
      style={ticks}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div
        className={`absolute inset-y-0.5 left-0.5 transition-[width] duration-500 ease-vault ${fills[tone]}`}
        style={{ width: `calc(${value}% - 4px)`, minWidth: value > 0 ? 2 : 0 }}
      />
    </div>
  );
}
