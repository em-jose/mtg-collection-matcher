import { test as base, expect } from '@playwright/test';

/**
 * Pages that behave like a returning visitor who already declined the
 * onboarding guide, so its prompt never covers what a test interacts with.
 * The init script runs before every load, so it survives the
 * localStorage.clear() + reload done by many tests. guide.spec.ts uses the
 * plain Playwright test to exercise the guide itself.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem('mtg-guide')) {
        localStorage.setItem('mtg-guide', JSON.stringify({ status: 'declined', stepId: 'collection' }));
      }
    });
    await provide(page);
  },
});

export { expect };
