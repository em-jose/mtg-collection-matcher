import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', '..', 'src', 'data', 'fixtures');
const monoBlueText = fs.readFileSync(path.join(dataDir, 'mono_blue_terror.txt'), 'utf-8');
const grixisAffinityText = fs.readFileSync(path.join(dataDir, 'grixis_affinity.txt'), 'utf-8');

const collection = `4 Delver of Secrets
4 Counterspell
20 Island
4 Myr Enforcer`;

// First visit: plain Playwright test, without the "guide declined" fixture
test.describe('Onboarding guide', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('offers the guide on first visit and remembers a refusal', async ({ page }) => {
    const prompt = page.getByRole('dialog', { name: /Want a step-by-step guide\?/i });
    await expect(prompt).toBeVisible();

    await prompt.getByRole('button', { name: /No, thanks/i }).click();
    await expect(prompt).toBeHidden();

    await page.reload();
    await expect(page.getByRole('heading', { name: /MTG Collection Matcher/i })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('walks through every step across both pages', async ({ page }) => {
    await page.getByRole('button', { name: /Show me how/i }).click();

    const guide = page.getByRole('dialog');
    await expect(guide).toContainText('Step 1 of');
    await expect(guide.getByRole('heading', { name: 'Add your collection' })).toBeVisible();
    await guide.getByRole('button', { name: 'Next' }).click();

    await expect(guide.getByRole('heading', { name: 'Add the decks you want' })).toBeVisible();
    await page.locator('textarea').first().fill(collection);
    await page.locator('textarea').nth(1).fill(monoBlueText);
    await page.getByRole('button', { name: /Add another deck/i }).click();
    await page.locator('textarea').nth(2).fill(grixisAffinityText);
    await guide.getByRole('button', { name: 'Next' }).click();

    // The compare step has no Next: it advances when the comparison runs
    await expect(guide.getByRole('heading', { name: 'Run the comparison' })).toBeVisible();
    await expect(guide.getByRole('button', { name: 'Next' })).toHaveCount(0);
    await page.getByRole('button', { name: /Compare Collection/i }).click();

    await expect(page).toHaveURL(/\/results/);
    await expect(guide).toContainText('Step 4 of 6');
    await expect(guide.getByRole('heading', { name: 'Review each deck' })).toBeVisible();
    await guide.getByRole('button', { name: 'Next' }).click();
    await expect(guide.getByRole('heading', { name: 'Cards shared between decks' })).toBeVisible();
    await guide.getByRole('button', { name: 'Next' }).click();
    await expect(guide.getByRole('heading', { name: 'Cost and shopping list' })).toBeVisible();
    await guide.getByRole('button', { name: 'Finish' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // Finished guides are not offered again
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /MTG Collection Matcher/i })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('can be restarted from the header', async ({ page }) => {
    await page.getByRole('button', { name: /No, thanks/i }).click();
    await page.getByRole('link', { name: 'Results' }).click();

    await page.getByRole('button', { name: /Show the step-by-step guide/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Add your collection' })).toBeVisible();
  });
});
