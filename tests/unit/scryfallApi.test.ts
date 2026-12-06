import { describe, it, expect } from 'vitest';
import { buildPriceMap, type ScryfallCard } from '../../src/services/scryfallApi';

// Minimal Scryfall card factory
function card(name: string, overrides: Partial<ScryfallCard> = {}): ScryfallCard {
  return {
    name,
    prices: { usd: '1.00', eur: '0.90' },
    image_uris: { small: `${name}-s`, normal: `${name}-n`, large: `${name}-l` },
    ...overrides,
  };
}

// Double-faced card: no top-level image_uris, images live on each face
const delver = card('Delver of Secrets // Insectile Aberration', {
  prices: { usd: '0.25', eur: '0.20' },
  image_uris: undefined,
  card_faces: [
    { image_uris: { small: 'delver-s', normal: 'delver-n', large: 'delver-front-l' } },
    { image_uris: { small: 'insect-s', normal: 'insect-n', large: 'insect-back-l' } },
  ],
});

describe('buildPriceMap', () => {
  it('keys single-faced cards by their lowercased name', () => {
    const map = buildPriceMap([card('Lightning Bolt')], ['Lightning Bolt']);

    expect(map.get('lightning bolt')).toMatchObject({
      name: 'Lightning Bolt',
      usd: 1,
      eur: 0.9,
      imageUrl: 'Lightning Bolt-l',
    });
  });

  it('finds a double-faced card by its front-face name', () => {
    const map = buildPriceMap([delver], ['Delver of Secrets']);

    const entry = map.get('delver of secrets');
    expect(entry).toBeDefined();
    expect(entry?.eur).toBe(0.2);
    // Image comes from the front face
    expect(entry?.imageUrl).toBe('delver-front-l');
  });

  it('keeps the full multi-face name as a key too', () => {
    const map = buildPriceMap([delver], ['Delver of Secrets']);

    expect(map.get('delver of secrets // insectile aberration')).toBe(
      map.get('delver of secrets')
    );
  });

  it('matches requested names case-insensitively', () => {
    const map = buildPriceMap([delver], ['delver OF secrets']);

    expect(map.get('delver of secrets')?.name).toBe(delver.name);
  });

  it('resolves split cards requested by their full name', () => {
    const fireIce = card('Fire // Ice');
    const map = buildPriceMap([fireIce], ['Fire // Ice']);

    expect(map.get('fire // ice')?.imageUrl).toBe('Fire // Ice-l');
  });

  it('does not invent entries for cards Scryfall did not return', () => {
    const map = buildPriceMap([card('Lightning Bolt')], ['Lightning Bolt', 'Not A Real Card']);

    expect(map.has('not a real card')).toBe(false);
    expect(map.size).toBe(1);
  });

  it('returns null prices and image when Scryfall has none', () => {
    const map = buildPriceMap(
      [card('Obscure Card', { prices: { usd: null, eur: null }, image_uris: undefined })],
      ['Obscure Card']
    );

    expect(map.get('obscure card')).toMatchObject({ usd: null, eur: null, imageUrl: null });
  });
});
