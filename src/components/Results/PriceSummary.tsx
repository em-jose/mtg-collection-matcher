import type { DeckMatchResult, CardPrice, Currency } from "@types";
import { calculateTotalPrice } from "@services/scryfallApi";
import { Plaque } from "@components/ui/Plaque";
import { LedgerRow } from "@components/ui/LedgerRow";
import { Emblem } from "@components/ui/Emblem";

interface PriceSummaryProps {
  results: DeckMatchResult[];
  prices: Map<string, CardPrice>;
  currency: Currency;
  className?: string;
}

/** The appraisal: cost to finish each deck, sealed with the house emblem */
export function PriceSummary({
  results,
  prices,
  currency,
  className = "",
}: PriceSummaryProps) {
  const currencySymbol = currency === "eur" ? "€" : "$";

  const deckPrices = results.map((r) => ({
    name: r.deck.name,
    price: calculateTotalPrice(r.missingCards, prices, currency),
  }));

  const totalPrice = deckPrices.reduce((s, d) => s + d.price, 0);

  if (totalPrice === 0) return null;

  return (
    <Plaque
      as="section"
      aria-labelledby="price-summary-heading"
      className={className}
    >
      <div className="mb-4 flex items-center gap-3">
        <Emblem className="h-9 w-9 shrink-0 text-brass-aged" />
        <div>
          <p className="engraved text-brass">Appraisal</p>
          <h3
            id="price-summary-heading"
            className="font-display text-2xl text-ivory"
          >
            Price Summary
          </h3>
        </div>
      </div>

      <div>
        {deckPrices.map((deck) => (
          <LedgerRow
            key={deck.name}
            value={`${currencySymbol}${deck.price.toFixed(2)}`}
          >
            <span className="text-ivory-veiled">{deck.name}</span>
          </LedgerRow>
        ))}
      </div>

      <div className="mt-4 flex items-end justify-between gap-4 border-t-[3px] border-double border-brass-aged pt-4">
        <span className="font-display text-xl text-ivory">Total</span>
        <span className="figures font-logo text-[2.75rem] leading-none text-brass-bright">
          {currencySymbol}
          {totalPrice.toFixed(2)}
        </span>
      </div>
    </Plaque>
  );
}
