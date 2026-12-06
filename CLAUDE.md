# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A client-side React app that compares a user's MTG card collection against one or more decklists, showing completion percentage per deck, cards shared across decks, and the cost (via Scryfall pricing) to finish each build. No backend — all parsing happens in the browser, and collection/deck data persists to `localStorage`.

## Commands

```bash
npm run dev          # start Vite dev server (http://localhost:5173)
npm run build         # tsc -b type-check, then vite build
npm run lint          # eslint .
npm run test          # vitest run (unit tests, single run)
npm run test:watch    # vitest (watch mode)
npm run test:e2e      # playwright test (auto-starts dev server on :5173)
npm run test:all      # vitest run && playwright test
```

Run a single unit test file: `npx vitest run tests/unit/deckMatcher.test.ts`
Run a single e2e test: `npx playwright test tests/e2e/app.spec.ts -g "renders the main heading"`

Unit tests live in `tests/unit/**/*.test.{ts,tsx}` (Vitest + jsdom + Testing Library, see `vitest.config.ts`). E2E tests live in `tests/e2e/` (Playwright, chromium/firefox/webkit, see `playwright.config.ts`).

## Architecture

**Data flow**: raw text/CSV input → parser → matcher → UI, orchestrated by `AppContext`.

1. **Parsing** (`src/services/`)
   - `collectionParser.ts` — parses a pasted collection (plain text like `1x Sol Ring (CMR)`, or Moxfield CSV — auto-detected by `isCSV`). Merges duplicate card names, summing quantities.
   - `deckParser.ts` — parses a single decklist into `mainboard`/`sideboard` sections. Section detection uses header keywords (`SECTION_MARKERS`: sideboard/sb:/side/commander/companion/deck/main) or a blank-line heuristic; commander/companion cards fold into mainboard.
   - Both share the card-line regex idiom: `^(\d+)x?\s+(.+?)(?:\s*[\(\[]([\w\d]+)[\)\]])?$` (quantity, name, optional set code).

2. **Matching** (`src/utils/`)
   - `cardNormalizer.ts` — `cardNamesMatch` is the single source of truth for whether two card name strings refer to the same card. It handles DFC/split-card front-face matching (e.g. "Fire" matches "Fire // Ice"). Always route name comparisons through this instead of raw string equality.
   - `deckMatcher.ts` — pure functions: `matchDeck`/`matchAllDecks` (owned vs. missing per deck), `findSharedCards` (cards needed by 2+ decks simultaneously, with shortage calculated against total combined need), `buildCombinedMissingList` (union of missing cards across decks, taking the *max* quantity needed rather than summing).

3. **State** (`src/context/AppContext.tsx`)
   - Single context (`useApp()`) holds collection text/parsed collection, per-deck inputs, match results, shared cards, combined missing list, Scryfall prices, and currency preference.
   - Collection text and deck inputs persist to `localStorage` (keys: `mtg-collection`, `mtg-decks`, `mtg-currency`); on mount, if saved data exists, comparison auto-runs.
   - `runComparison()` re-parses all deck inputs and calls the `deckMatcher` functions — this is the one place parsing/matching are wired together for the UI.
   - There is no separate global store; all cross-page state goes through this context.

4. **Pricing** (`src/services/scryfallApi.ts`, `src/hooks/useCardPrices.ts`)
   - `fetchCardPrices` batches unique card names into groups of 75 (Scryfall's `/cards/collection` limit) with a 100ms delay between batches. Results key on lowercased card name.
   - `useCardPrices` is the hook components call to trigger fetching for a given card list, writing loaded/loading/progress back into `AppContext`.

5. **Onboarding guide** (`src/utils/guide.ts`, `src/context/GuideContext.tsx`, `src/components/Guide/GuideTour.tsx`)
   - On the first visit the home page asks whether to show a step-by-step guide; the choice and the current step persist in `localStorage` (`mtg-guide`), so it is only asked once. The header's "Guide" button restarts it.
   - Steps are pure data in `guide.ts` (3 on the home page, 3 on the results page; the shared-cards step is skipped when there are none). Each step highlights the element marked `data-guide="<step id>"`; the home action bar is marked `data-guide-dock` so the card sits above it.
   - The compare step has no "Next": reaching `/results` with results advances the guide.
   - e2e: `tests/e2e/fixtures.ts` pre-declines the guide so its prompt never covers what a test clicks; `guide.spec.ts` uses plain Playwright to test the guide itself.

6. **Pages/components**: `HomePage` (collection + deck inputs) and `ResultsPage` (`ResultsDashboard` composing `DeckResult`, `SharedCards`, `MissingCardsList`, `PriceSummary`) under `src/pages`, routed via `react-router-dom` in `App.tsx`. Reusable primitives live in `src/components/ui/`.

7. **Example/test data**: `src/data/exampleData.ts` feeds the in-app "load example data" button; `src/data/fixtures/` holds real-format sample decklists/CSV used by e2e tests.

## Conventions

- Path aliases (`@components`, `@context`, `@pages`, `@services`, `@utils`, `@hooks`, `@data`, `@types`) are defined in both `vite.config.ts` and `tsconfig.app.json` — keep them in sync if adding a new aliased directory.
- Business logic (parsing, matching, normalization) is kept as pure, framework-free functions in `src/services/` and `src/utils/`, unit-tested directly — UI components stay thin wrappers around `AppContext` state.
- React Compiler (babel-plugin-react-compiler via `@rolldown/plugin-babel`) is enabled in `vite.config.ts`, so manual memoization is generally unnecessary.

## Design system (Neo-Deco)

The UI follows an original Art Deco / retrofuturist identity ("the collector's vault"). All ornament is original SVG/CSS geometry — never add third-party images, icons or textures.

- **Tokens** live in the `@theme` block of `src/index.css`. Colors are named after materials (`obsidian`, `marble`, `jade`, `brass`, `brass-bright`, `brass-aged`, `brass-line`, `ivory`, `ivory-veiled`, `patina`) plus semantic inks: `verdigris` (owned / ≥80%), `brass` (in progress), `oxide` on `burgundy` (missing / destructive), `petrol-ink` on `petrol` (shared / info). Do not use Tailwind's default palette (`gray-*`, `amber-*`…), rounded corners or glow shadows.
- **Fonts** (SIL OFL 1.1, self-hosted via `@fontsource`, imported in `main.tsx`): `font-display` Marcellus for titles and deck names; `font-logo` Poiret One only for the logotype and figures ≥36px; `font-sans` IBM Plex Sans for everything else. Use the `figures` utility (tabular numerals) for quantities and prices.
- **Utilities** in `index.css`: `engraved` (tracked uppercase labels), `notch-step` / `notch-chamfer` (corner cuts), `brass-plate` (primary action surface — animate it via `background-position` only), `marble`, `rule-double`.
- **Primitives** in `src/components/ui/`: `Plaque` (brass-framed panel), `Button` (`primary` | `secondary` | `danger` | `quiet`), `DecoRule`, `SectionTitle`, `LedgerRow` (qty · name · dotted leader · value), `Emblem`, `Skyline`, `VaultDoor`, plus `fieldStyles.ts` for inputs. Compose these instead of styling new panels or buttons by hand.
- **Responsive ornament** steps down with the viewport: stepped corners and double rules on md+, chamfers and single rules on mobile, skyline hidden below md.
- **e2e selectors** depend on visible copy ("Compare Collection", "Show details", "You have N of M cards"…) and on the percentage being the only `%` text on the results page — keep both intact when restyling.

## Git

- Do not add `Co-Authored-By` trailers (or any other Claude/AI attribution) to commit messages.
