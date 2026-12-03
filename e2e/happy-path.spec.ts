import { expect, test } from '@playwright/test';

test('dashboard search -> account -> add policy', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'My Accounts' })).toBeVisible();

  await page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first().fill('Acme');
  await expect(page).toHaveURL(/q=Acme/);
  await page.getByRole('row', { name: /Acme Logistics/ }).first().click();
  await expect(page).toHaveURL(/\/account\/\d+/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await expect(page.locator('app-policies-table tbody tr').first()).toBeVisible();
  const rowsBefore = await page.locator('app-policies-table tbody tr').count();
  await page.getByRole('button', { name: /add policy/i }).click();

  const dialog = page.getByRole('dialog');
  const number = `POL-${Math.floor(100 + Math.random() * 899)}-${Math.floor(100 + Math.random() * 899)}`;
  await dialog.getByLabel('Policy number').fill(number);
  await dialog.getByLabel('Premium (USD)').fill('12345');
  await dialog.getByLabel('Effective date').fill('2026-01-01');
  await dialog.getByLabel('Expiration date').fill('2027-01-01');
  await dialog.getByRole('button', { name: 'Add policy' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.locator('app-policies-table tbody tr')).toHaveCount(rowsBefore + 1);
  await expect(page.getByText(number)).toBeVisible();
});

test('viewer cannot open an account page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('uw.role', 'viewer'));
  await page.goto('/account/1');
  await expect(page).toHaveURL(/\/dashboard/);
});
