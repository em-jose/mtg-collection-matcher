import { useState, useCallback } from "react";
import type { DeckMatchResult, CardPrice, Currency } from "@types";
import { ProgressBar } from "@components/ui/ProgressBar";
import { CardImage } from "@components/ui/CardImage";
import { calculateTotalPrice } from "@services/scryfallApi";
import { Plaque } from "@components/ui/Plaque";
import { Button } from "@components/ui/Button";
import { LedgerRow } from "@components/ui/LedgerRow";

function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  return { copied, copy };
}

interface DeckResultProps {
  result: DeckMatchResult;
  prices: Map<string, CardPrice>;
  currency: Currency;
}

export function DeckResult({ result, prices, currency }: DeckResultProps) {
  const [expanded, setExpanded] = useState(false);
  const { copied, copy } = useCopyToClipboard();
  const missingPrice = calculateTotalPrice(
    result.missingCards,
    prices,
    currency,
  );
  const currencySymbol = currency === "eur" ? "\u20AC" : "$";

  const handleCopyMissing = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = result.missingCards
      .map((c) => `${c.quantity} ${c.name}`)
      .join("\n");
    copy(text);
  };

  const missingQty = result.missingCards.reduce((s, c) => s + c.quantity, 0);
  const ownedQty = result.ownedCards.reduce((s, c) => s + c.quantity, 0);
  const pctTone =
    result.percentage >= 80
      ? "text-verdigris"
      : result.percentage >= 50
        ? "text-brass-bright"
        : "text-oxide";

  return (
    <Plaque as="article" contentClassName="">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="w-full cursor-pointer p-5 text-left transition-colors duration-200 ease-vault hover:bg-jade/30 sm:p-6"
      >
        <div className="mb-1 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="engraved text-brass">Commission</p>
            <h3 className="font-display text-2xl text-ivory sm:text-[1.75rem]">
              {result.deck.name}
            </h3>
          </div>
          <span
            className={`figures shrink-0 font-logo text-monument ${pctTone}`}
          >
            {result.percentage}%
          </span>
        </div>

        <ProgressBar
          percentage={result.percentage}
          label={`${result.deck.name} completion`}
          className="mt-3 mb-3"
        />

        <div className="figures flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
          <span className="text-ivory-veiled">
            You have{" "}
            <span className="font-medium text-ivory">{result.ownedCount}</span>{" "}
            of{" "}
            <span className="font-medium text-ivory">{result.totalCount}</span>{" "}
            cards
          </span>
          {missingPrice > 0 && (
            <span className="text-oxide">
              Missing: {currencySymbol}
              {missingPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div className="engraved mt-4 flex items-center gap-2 text-[0.6875rem] text-patina">
          <svg
            className={`h-3 w-3 transition-transform duration-200 ease-vault ${expanded ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 12 12"
            aria-hidden="true"
          >
            <path strokeWidth={1.5} d="M1 4l5 5 5-5" />
          </svg>
          <span>{expanded ? "Hide" : "Show"} details</span>
        </div>
      </button>

      {expanded && (
        <div className="grid gap-8 border-t border-brass-line p-5 sm:p-6 lg:grid-cols-2">
          {/* Missing cards */}
          {result.missingCards.length > 0 && (
            <section>
              <div className="mb-3 flex min-h-10 items-center justify-between gap-3 border-b border-brass-line pb-2">
                <h4 className="engraved text-oxide">
                  Missing ({missingQty} cards)
                </h4>
                <Button
                  size="sm"
                  variant={copied ? "quiet" : "secondary"}
                  onClick={handleCopyMissing}
                  className={copied ? "text-verdigris" : ""}
                >
                  {copied ? "Copied!" : "Copy missing"}
                </Button>
              </div>
              <div>
                {result.missingCards.map((card) => {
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
            </section>
          )}

          {/* Owned cards */}
          {result.ownedCards.length > 0 && (
            <section>
              <h4 className="engraved mb-3 flex min-h-10 items-center border-b border-brass-line pb-2 text-verdigris">
                Owned ({ownedQty} cards)
              </h4>
              <div>
                {result.ownedCards.map((card) => (
                  <LedgerRow
                    key={card.name}
                    quantity={card.quantity}
                    tone="owned"
                  >
                    <CardImage cardName={card.name} prices={prices}>
                      <span className="cursor-help">{card.name}</span>
                    </CardImage>
                  </LedgerRow>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </Plaque>
  );
}
