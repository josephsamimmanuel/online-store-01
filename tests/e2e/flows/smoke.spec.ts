import { expect, test } from '@playwright/test';

/**
 * Placeholder smoke flow.
 * Skipped in CI until M5 (full e2e gate). Run locally against buyer-app on E2E_BASE_URL.
 */
test.describe('smoke', () => {
  test.skip(!!process.env.CI, 'E2E smoke skipped in CI until M5');

  test('home page has a non-empty title', async ({ page }) => {
    await page.goto('/');
    await expect(page).not.toHaveTitle('');
  });
});
