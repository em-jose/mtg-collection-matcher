import { useMemo } from "react";
import { useApp } from "@hooks/useApp";
import { useCardPrices } from "@hooks/useCardPrices";
import { DeckResult } from "@components/Results/DeckResult";
import { SharedCards } from "@components/Results/SharedCards";
import { MissingCardsList } from "@components/Results/MissingCardsList";
import { PriceSummary } from "@components/Results/PriceSummary";
import { CurrencySelector } from "@components/ui/CurrencySelector";
import { LoadingSpinner } from "@components/ui/LoadingSpinner";
import { Button } from "@components/ui/Button";
import { DecoRule } from "@components/ui/DecoRule";
import { SectionTitle } from "@components/ui/SectionTitle";
import { VaultDoor } from "@components/ui/VaultDoor";

export function ResultsDashboard() {
  const {
    results,
    sharedCards,
    combinedMissing,
    prices,
    pricesLoading,
    pricesProgress,
    pricesError,
    currency,
    setCurrency,
    collection,
  } = useApp();

  // Fetch prices/images for ALL cards across all decks (not just missing)
  const allDeckCards = useMemo(() => {
    if (!results) return [];
    const map = new Map<string, { name: string; quantity: number }>();
    for (const r of results) {
      for (const card of [...r.ownedCards, ...r.missingCards]) {
        const key = card.name.toLowerCase();
        if (!map.has(key)) {
          map.set(key, { name: card.name, quantity: card.quantity });
        }
      }
    }
    return Array.from(map.values());
  }, [results]);
  const { retry: retryPrices } = useCardPrices(allDeckCards);

  if (!results || results.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <VaultDoor className="mb-8 h-40 w-40 sm:h-48 sm:w-48" />
        <h2 className="mb-2 font-display text-3xl text-ivory">
          No results yet
        </h2>
        <DecoRule className="mb-4 w-48" />
        <p className="max-w-md text-ivory-veiled">
          Import your collection and add some decks to compare.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Results header */}
      <div className="space-y-5">
        <SectionTitle
          as="h2"
          eyebrow="Overview"
          title={<span className="text-3xl sm:text-4xl">Results</span>}
          aside={
            <div className="flex flex-wrap items-center gap-4">
              {pricesLoading && (
                <div className="figures flex items-center gap-2 text-sm text-ivory-veiled">
                  <LoadingSpinner size="sm" />
                  <span>
                    Loading prices ({pricesProgress.loaded}/
                    {pricesProgress.total})
                  </span>
                </div>
              )}
              <CurrencySelector currency={currency} onChange={setCurrency} />
            </div>
          }
        />
        <p className="figures -mt-2 text-sm text-ivory-veiled">
          Comparing {results.length} deck{results.length > 1 ? "s" : ""} against
          your collection of {collection?.uniqueCards || 0} unique cards
        </p>
        <DecoRule />
      </div>

      {/* Price loading error */}
      {pricesError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 border border-burgundy bg-burgundy/30 px-4 py-3 text-sm text-oxide"
        >
          <span>{pricesError}</span>
          <Button size="sm" variant="quiet" onClick={retryPrices}>
            Retry
          </Button>
        </div>
      )}

      {/* Deck results */}
      <div className="grid gap-6" data-guide="deck-results">
        {results
          .sort((a, b) => b.percentage - a.percentage)
          .map((result) => (
            <DeckResult
              key={result.deck.id}
              result={result}
              prices={prices}
              currency={currency}
            />
          ))}
      </div>

      {/* Shared cards */}
      {sharedCards.length > 0 && (
        <div data-guide="shared">
          <SharedCards sharedCards={sharedCards} prices={prices} />
        </div>
      )}

      {/* Price summary beside the missing cards list on large screens */}
      <div
        className="flex flex-col gap-6 lg:flex-row lg:items-start"
        data-guide="shopping"
      >
        <PriceSummary
          results={results}
          prices={prices}
          currency={currency}
          className="lg:sticky lg:top-24 lg:w-80 lg:shrink-0"
        />
        <MissingCardsList
          cards={combinedMissing}
          prices={prices}
          currency={currency}
          className="min-w-0 flex-1"
        />
      </div>
    </div>
  );
}
