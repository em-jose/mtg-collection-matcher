import type { ReactNode } from "react";

interface DecoRuleProps {
  /** Optional engraved label set in the middle of the rule */
  label?: ReactNode;
  className?: string;
}

/** Double-outlined lozenge used as the rule's centrepiece */
function Lozenge() {
  return (
    <svg
      viewBox="0 0 46 18"
      className="h-[18px] w-[46px] shrink-0 text-brass"
      aria-hidden="true"
    >
      <path d="M23 1l8 8-8 8-8-8z" fill="none" stroke="currentColor" />
      <path d="M23 5l4 4-4 4-4-4z" fill="currentColor" />
      <path d="M2 9h9M35 9h9" stroke="currentColor" />
    </svg>
  );
}

/**
 * Section divider: double brass hairline with a lozenge (or a label) on the
 * axis. Collapses to a single hairline on small screens.
 */
export function DecoRule({ label, className = "" }: DecoRuleProps) {
  const line =
    "flex-1 h-[5px] border-y border-brass-aged max-sm:h-px max-sm:border-b-0";

  return (
    <div
      className={`flex items-center gap-3 ${className}`}
      role={label ? undefined : "separator"}
    >
      <span className={line} aria-hidden="true" />
      {label ? (
        <span className="engraved shrink-0 px-1 text-brass">{label}</span>
      ) : (
        <Lozenge />
      )}
      <span className={line} aria-hidden="true" />
    </div>
  );
}
