import type { Currency } from "@types";

interface CurrencySelectorProps {
  currency: Currency;
  onChange: (currency: Currency) => void;
}

const OPTIONS: Currency[] = ["eur", "usd"];

/** Two-position brass switch, like a teller's counter selector */
export function CurrencySelector({
  currency,
  onChange,
}: CurrencySelectorProps) {
  return (
    <div
      className="inline-flex border border-brass-aged bg-obsidian-deep p-0.5"
      role="group"
      aria-label="Currency"
    >
      {OPTIONS.map((option) => {
        const active = currency === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={active}
            className={`min-h-8 px-3 text-xs font-medium uppercase tracking-engraved transition-colors duration-200 ease-vault ${
              active
                ? "brass-plate"
                : "text-ivory-veiled hover:text-brass-bright"
            }`}
          >
            {option.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
