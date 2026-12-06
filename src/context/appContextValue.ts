import { createContext } from "react";
import type {
  Card,
  UserCollection,
  DeckInput,
  DeckMatchResult,
  SharedCard,
  CardPrice,
  Currency,
} from "@types";

interface AppState {
  // Input state
  collectionText: string;
  collection: UserCollection | null;
  deckInputs: DeckInput[];

  // Results state
  results: DeckMatchResult[] | null;
  sharedCards: SharedCard[];
  combinedMissing: Card[];

  // Prices
  prices: Map<string, CardPrice>;
  pricesLoading: boolean;
  pricesProgress: { loaded: number; total: number };
  pricesError: string | null;

  // Settings
  currency: Currency;
}

export interface AppContextType extends AppState {
  setCollectionText: (text: string) => void;
  importCollection: (text: string) => void;
  addDeckInput: () => void;
  removeDeckInput: (id: string) => void;
  updateDeckInput: (
    id: string,
    field: "name" | "content",
    value: string,
  ) => void;
  runComparison: () => void;
  setCurrency: (currency: Currency) => void;
  setPrices: (prices: Map<string, CardPrice>) => void;
  setPricesLoading: (loading: boolean) => void;
  setPricesProgress: (progress: { loaded: number; total: number }) => void;
  setPricesError: (error: string | null) => void;
  resetResults: () => void;
  resetAll: () => void;
  loadExampleData: () => Promise<void>;
  canCompare: boolean;
}

export const AppContext = createContext<AppContextType | null>(null);
