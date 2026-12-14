import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openPlanner } from './helpers';

const scan = (page: Page) =>
  new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

async function loadAndOpenEverything(page: Page) {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await page.getByText('Details for year 4').click();
  await page.getByText('How is this calculated?').click();
  await page.getByRole('textbox', { name: 'Hypothetical departure date' }).fill('01/01/2027');
  await page.getByRole('textbox', { name: 'Hypothetical return date' }).fill('01/08/2027');
}

test('the dashboard leads with the earliest date and explains each year', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  const card = page.getByRole('region', { name: 'Presence assessment' });
  await expect(card).toContainText('10 April 2027');
  await expect(card).toContainText('other requirements');
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await expect(page.getByText('1 of 5 annual requirements not met.')).toBeVisible();
  await page.getByText('Details for year 4').click();
  await expect(page.getByText(/Fails: 178 days is 62 days below/)).toBeVisible();
});

test('the what-if trip is separate from the travel history', async ({ page }) => {
  await loadAndOpenEverything(page);
  await expect(page.getByText(/Hypothetical result, not your recorded history/)).toBeVisible();
  await expect(page.getByRole('status').first()).toContainText('10 Apr to 13 Jun 2027');
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Hypothetical departure date' })).toHaveValue('');
});

test('the presence calendar navigates and shows a trip', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  const calendar = page.locator('section').filter({ hasText: 'Where you were, day by day' });
  await expect(calendar.getByRole('heading', { name: 'December 2026' })).toBeVisible();
  await calendar.getByRole('button', { name: 'Next month' }).click();
  await expect(calendar.getByRole('heading', { name: 'January 2027' })).toBeVisible();
  await calendar.getByRole('button', { name: /^15 January 2027/ }).click();
  await expect(calendar.getByText('Planned trip: 120 days')).toBeVisible();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`expanded dashboard has no accessibility violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await loadAndOpenEverything(page);
    const result = await scan(page);
    expect(result.violations).toEqual([]);
  });
}

for (const [name, size] of [
  ['mobile', { width: 375, height: 800 }],
  ['tablet', { width: 768, height: 1024 }],
] as const) {
  test(`${name}: dashboard has no horizontal scroll`, async ({ page }) => {
    await page.setViewportSize(size);
    await loadAndOpenEverything(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
}

test('print shows the summary and hides the controls', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await page.emulateMedia({ media: 'print' });
  const doc = page.getByLabel('Printable summary');
  await expect(doc).toBeVisible();
  await expect(doc).toContainText('Earliest potential application date: 10 April 2027');
  await expect(doc).toContainText('Five-year presence breakdown');
  await expect(doc).toContainText('Official guidance');
  await expect(page.getByRole('button', { name: 'Reset and clear data' })).toBeHidden();
});
