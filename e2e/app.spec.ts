import { expect, test } from '@playwright/test';

test('nepřihlášeného uživatele pošle na přihlašovací obrazovku', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Casino' })).toBeVisible();
  await expect(page.getByText('Přihlášení')).toBeVisible();
  await expect(page.getByText('Registrace')).toBeVisible();
});
