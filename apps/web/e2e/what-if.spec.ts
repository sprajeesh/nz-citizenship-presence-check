import { expect, test } from '@playwright/test';
import { openPlanner } from './helpers';

test('adding a planned trip lowers the margin; removing it restores it', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  const verdict = page.getByRole('status').first();
  await expect(verdict).toContainText('10 Apr to 13 Jun 2027');
  await expect(verdict).toContainText('6 days to spare');

  // The window edges come from the 2023 trip, so without the planned trip only the margin grows.
  await page.getByRole('button', { name: /Delete trip 25 Nov 2026/ }).click();
  await page.getByRole('button', { name: 'Delete trip', exact: true }).click();
  await expect(verdict).toContainText('10 Apr to 13 Jun 2027');
  await expect(verdict).toContainText('23 days to spare');

  // Add it back as a planned trip and watch the margin fall again.
  await page.getByRole('button', { name: 'Add trip' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add a trip' });
  await dialog.getByLabel('Departure date', { exact: true }).fill('25/11/2026');
  await dialog.getByLabel('Return date', { exact: true }).fill('25/03/2027');
  await dialog.getByRole('switch', { name: /Planned/ }).check();
  await dialog.getByRole('button', { name: 'Save trip' }).click();
  await expect(verdict).toContainText('6 days to spare');
  await expect(page.getByRole('slider', { name: /^Trip 4/ })).toBeVisible();
});

test('shifting a planned trip with the slider moves the window', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  const verdict = page.getByRole('status').first();
  const slider = page.getByRole('slider', { name: /^Trip 4/ });

  await slider.focus();
  await page.keyboard.press('End'); // jump to +60 days
  await expect(verdict).not.toContainText('10 Apr to 13 Jun 2027');
});
