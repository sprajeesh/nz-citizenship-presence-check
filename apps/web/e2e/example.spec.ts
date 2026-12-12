import { expect, test } from '@playwright/test';
import { openPlanner } from './helpers';

test('load the example and see the 10 Apr to 13 Jun window', async ({ page }) => {
  await openPlanner(page);
  await expect(page.getByText(/240 days in each of the 5 years/)).toBeVisible();

  await page.getByRole('button', { name: 'Load example' }).first().click();

  const verdict = page.getByRole('status').first();
  await expect(verdict).toContainText('You can apply from 10 Apr to 13 Jun 2027');
  await expect(verdict).toContainText(
    'Safest date: 12 May (6 days to spare, centred in the window)',
  );

  // The best date is starred and selected, and the day detail shows the fixture numbers.
  await expect(
    page.getByRole('button', { name: /^12 May 2027, eligible, 6 days to spare, best date/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('p', { hasText: '12 May 2027:' })).toContainText('6 days to spare');

  // The day after the window fails, and the detail says why.
  await page.getByRole('button', { name: /^14 June 2027, not eligible/ }).click();
  await expect(page.getByText(/Not met: year 5 is 1 day short of 240/)).toBeVisible();
});

test('the example survives a reload through the URL hash', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await expect(page).toHaveURL(/#.+/);
  await page.reload();
  await expect(page.getByRole('status').first()).toContainText('10 Apr to 13 Jun 2027');
});
