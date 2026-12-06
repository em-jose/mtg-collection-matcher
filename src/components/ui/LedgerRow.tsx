import type { ReactNode } from "react";

type LedgerTone = "missing" | "owned" | "neutral";

interface LedgerRowProps {
  /** Card quantity, printed as "4×" in the row's tone */
  quantity?: number;
  /** Row label, usually a card name wrapped in CardImage */
  children: ReactNode;
  /** Right-aligned figure (price, total...). Omitted → no dotted leader */
  value?: ReactNode;
  tone?: LedgerTone;
  className?: string;
}

const qtyTone: Record<LedgerTone, string> = {
  missing: "text-oxide",
  owned: "text-verdigris",
  neutral: "text-brass",
};

const labelTone: Record<LedgerTone, string> = {
  missing: "text-ivory",
  owned: "text-ivory-veiled",
  neutral: "text-ivory",
};

/**
 * Account-book line: quantity, name, a dotted leader and a tabular figure,
 * all on one baseline.
 */
export function LedgerRow({
  quantity,
  children,
  value,
  tone = "neutral",
  className = "",
}: LedgerRowProps) {
  return (
    <div
      className={`figures flex items-baseline gap-2 py-1 text-[0.9375rem] ${className}`}
    >
      {quantity !== undefined && (
        <span className={`w-7 shrink-0 ${qtyTone[tone]}`}>{quantity}×</span>
      )}
      <span className={`min-w-0 ${labelTone[tone]}`}>{children}</span>
      {value !== undefined && value !== null && (
        <>
          <span
            className="min-w-4 flex-1 translate-y-[-4px] border-b border-dotted border-brass-line"
            aria-hidden="true"
          />
          <span className="shrink-0 whitespace-nowrap text-ivory">{value}</span>
        </>
      )}
    </div>
  );
}
