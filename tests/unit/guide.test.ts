import { describe, it, expect } from 'vitest';
import {
  GUIDE_STEPS,
  INITIAL_GUIDE_STATE,
  firstStepOn,
  getVisibleSteps,
  parseGuideState,
  resolveStep,
} from '../../src/utils/guide';

describe('parseGuideState', () => {
  it('starts unasked when nothing is stored', () => {
    expect(parseGuideState(null)).toEqual(INITIAL_GUIDE_STATE);
  });

  it('restores a stored choice and step', () => {
    expect(parseGuideState('{"status":"declined","stepId":"collection"}').status).toBe('declined');
    expect(parseGuideState('{"status":"active","stepId":"shopping"}')).toEqual({
      status: 'active',
      stepId: 'shopping',
    });
  });

  it('falls back to defaults for corrupt or unknown values', () => {
    expect(parseGuideState('not json')).toEqual(INITIAL_GUIDE_STATE);
    expect(parseGuideState('{"status":"maybe","stepId":"nowhere"}')).toEqual(INITIAL_GUIDE_STATE);
  });
});

describe('getVisibleSteps', () => {
  it('keeps the shared step only when decks share cards', () => {
    expect(getVisibleSteps(true)).toHaveLength(GUIDE_STEPS.length);
    expect(getVisibleSteps(false).map(s => s.id)).not.toContain('shared');
  });

  it('starts with the three home steps', () => {
    expect(getVisibleSteps(false).slice(0, 3).map(s => s.id)).toEqual([
      'collection',
      'decks',
      'compare',
    ]);
  });
});

describe('resolveStep', () => {
  it('returns the stored step when it is visible', () => {
    expect(resolveStep('decks', getVisibleSteps(false)).id).toBe('decks');
  });

  it('moves on to the next visible step when the stored one is hidden', () => {
    expect(resolveStep('shared', getVisibleSteps(false)).id).toBe('shopping');
  });
});

describe('firstStepOn', () => {
  it('finds the first step of each page', () => {
    const visible = getVisibleSteps(true);
    expect(firstStepOn('/', visible).id).toBe('collection');
    expect(firstStepOn('/results', visible).id).toBe('deck-results');
  });
});
