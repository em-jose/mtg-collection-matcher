/**
 * Step-by-step onboarding guide: step definitions and the persisted state.
 * Pure functions only, so the flow can be unit-tested without React.
 */

export type GuideStatus = 'unasked' | 'active' | 'declined' | 'finished';

export type GuideStepId =
  | 'collection'
  | 'decks'
  | 'compare'
  | 'deck-results'
  | 'shared'
  | 'shopping';

export type GuideRoute = '/' | '/results';

export interface GuideStep {
  id: GuideStepId;
  route: GuideRoute;
  title: string;
  body: string;
  /** Only shown when the comparison found cards shared between decks */
  requiresShared?: boolean;
}

export interface GuideState {
  status: GuideStatus;
  stepId: GuideStepId;
}

export const GUIDE_STORAGE_KEY = 'mtg-guide';

export const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'collection',
    route: '/',
    title: 'Add your collection',
    body: 'Export your collection from Moxfield as text or CSV and paste it here, or upload the file. A plain list such as "4 Lightning Bolt" works too.',
  },
  {
    id: 'decks',
    route: '/',
    title: 'Add the decks you want',
    body: 'Paste a decklist into each deck panel, exported from Moxfield or any deckbuilding site. Name it if you like, and add more decks to compare several at once.',
  },
  {
    id: 'compare',
    route: '/',
    title: 'Run the comparison',
    body: 'Press Compare Collection to match your collection against every deck. The guide continues on the results page.',
  },
  {
    id: 'deck-results',
    route: '/results',
    title: 'Review each deck',
    body: 'Each deck shows how much of it you already own. Open a deck to list the cards you own and the ones you are missing, and point at a card name to preview it.',
  },
  {
    id: 'shared',
    route: '/results',
    title: 'Cards shared between decks',
    body: 'These cards are needed by several decks at the same time, with how many extra copies you need to build all of them together.',
    requiresShared: true,
  },
  {
    id: 'shopping',
    route: '/results',
    title: 'Cost and shopping list',
    body: 'See what it costs to finish each deck with Scryfall prices, and copy the combined list of missing cards to buy them in one go.',
  },
];

export const INITIAL_GUIDE_STATE: GuideState = { status: 'unasked', stepId: 'collection' };

const STATUSES: GuideStatus[] = ['unasked', 'active', 'declined', 'finished'];

export function parseGuideState(raw: string | null): GuideState {
  if (!raw) return INITIAL_GUIDE_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<GuideState>;
    const status = STATUSES.includes(parsed.status as GuideStatus)
      ? (parsed.status as GuideStatus)
      : INITIAL_GUIDE_STATE.status;
    const stepId = GUIDE_STEPS.some(s => s.id === parsed.stepId)
      ? (parsed.stepId as GuideStepId)
      : INITIAL_GUIDE_STATE.stepId;
    return { status, stepId };
  } catch {
    return INITIAL_GUIDE_STATE;
  }
}

/** Steps that apply to the current results (the shared step needs shared cards) */
export function getVisibleSteps(hasShared: boolean): GuideStep[] {
  return GUIDE_STEPS.filter(s => !s.requiresShared || hasShared);
}

/**
 * The step to show for a stored id. If that step is not visible (e.g. the
 * shared step after a comparison without shared cards), fall forward to the
 * next visible one.
 */
export function resolveStep(stepId: GuideStepId, visible: GuideStep[]): GuideStep {
  const order = GUIDE_STEPS.findIndex(s => s.id === stepId);
  return (
    visible.find(s => GUIDE_STEPS.findIndex(g => g.id === s.id) >= order) ??
    visible[visible.length - 1]
  );
}

export function firstStepOn(route: GuideRoute, visible: GuideStep[]): GuideStep {
  return visible.find(s => s.route === route) ?? visible[0];
}
