import { expect, test } from '@playwright/test';

test('nepřihlášeného uživatele pošle na přihlašovací obrazovku', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Casino' })).toBeVisible();
  await expect(page.getByText('Přihlas se do svého účtu')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Přihlásit se' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vytvořit účet' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zapomenuté heslo?' })).toBeVisible();
});
