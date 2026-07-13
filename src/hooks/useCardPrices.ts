import { useEffect, useState } from 'react';
import type { Card } from '@types';
import { fetchCardPrices } from '@services/scryfallApi';
import { useApp } from '@context/AppContext';

/**
 * Hook that fetches prices from Scryfall for the given cards.
 * Automatically triggers when cards change. Exposes `retry` to
 * re-run the fetch after a failure without changing `cards`.
 */
export function useCardPrices(cards: Card[]) {
  const { setPrices, setPricesLoading, setPricesProgress, setPricesError } = useApp();
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (cards.length === 0) return;

    let cancelled = false;

    async function load() {
      setPricesLoading(true);
      setPricesProgress({ loaded: 0, total: cards.length });
      setPricesError(null);

      try {
        const result = await fetchCardPrices(cards, (loaded, total) => {
          if (!cancelled) {
            setPricesProgress({ loaded, total });
          }
        });
        if (!cancelled) {
          setPrices(result);
        }
      } catch (error) {
        console.error('Failed to fetch card prices:', error);
        if (!cancelled) {
          setPricesError('Could not load prices from Scryfall. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setPricesLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [cards, retryToken, setPrices, setPricesLoading, setPricesProgress, setPricesError]);

  return { retry: () => setRetryToken((t) => t + 1) };
}
