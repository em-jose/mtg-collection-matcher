import { useState } from "react";
import type { Card, CardPrice, Currency } from "@types";
import { calculateTotalPrice } from "@services/scryfallApi";
import { CardImage } from "@components/ui/CardImage";
import { Plaque } from "@components/ui/Plaque";
import { Button } from "@components/ui/Button";
import { LedgerRow } from "@components/ui/LedgerRow";
import { SectionTitle } from "@components/ui/SectionTitle";

interface MissingCardsListProps {
  cards: Card[];
  prices: Map<string, CardPrice>;
  currency: Currency;
  className?: string;
}

export function MissingCardsList({
  cards,
  prices,
  currency,
  className = "",
}: MissingCardsListProps) {
  const [copied, setCopied] = useState(false);
  const totalPrice = calculateTotalPrice(cards, prices, currency);
  const currencySymbol = currency === "eur" ? "\u20AC" : "$";

  if (cards.length === 0) return null;

  const textList = cards.map((c) => `${c.quantity} ${c.name}`).join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textList);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = textList;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const totalQty = cards.reduce((s, c) => s + c.quantity, 0);

  return (
    <Plaque
      as="section"
      aria-labelledby="missing-cards-heading"
      className={className}
    >
      <SectionTitle
        eyebrow="Acquisitions"
        title="All Missing Cards"
        id="missing-cards-heading"
        className="mb-2"
        aside={
          <Button
            size="sm"
            variant={copied ? "secondary" : "primary"}
            onClick={handleCopy}
            className={copied ? "text-verdigris" : ""}
          >
            {copied ? "Copied!" : "Copy to clipboard"}
          </Button>
        }
      />
      <p className="figures mb-4 text-sm text-ivory-veiled">
        {totalQty} cards total
        {totalPrice > 0 && (
          <span className="ml-2 text-brass-bright">
            {currencySymbol}
            {totalPrice.toFixed(2)}
          </span>
        )}
      </p>

      {/* Ledger well: two columns of entries on wide screens */}
      <div className="max-h-96 overflow-y-auto border border-brass-line border-t-[3px] border-t-brass-aged border-double bg-obsidian-deep px-4 py-3 md:columns-2 md:gap-8">
        {cards.map((card) => {
          const price = prices.get(card.name.toLowerCase());
          const unitPrice = price
            ? currency === "usd"
              ? price.usd
              : price.eur
            : null;
          return (
            <LedgerRow
              key={card.name}
              quantity={card.quantity}
              tone="missing"
              className="break-inside-avoid"
              value={
                unitPrice
                  ? `${currencySymbol}${(unitPrice * card.quantity).toFixed(2)}`
                  : undefined
              }
            >
              <CardImage cardName={card.name} prices={prices}>
                <span className="cursor-help">{card.name}</span>
              </CardImage>
            </LedgerRow>
          );
        })}
      </div>
    </Plaque>
  );
}
