import { expect, test } from '@playwright/test';

test('opens the casino games screen', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Casino', { exact: true })).toBeVisible();
  await expect(page.getByText('Coin Flip')).toBeVisible();
  await expect(page.getByText('Hraje se pouze o virtuální kredity.')).toBeVisible();
});
