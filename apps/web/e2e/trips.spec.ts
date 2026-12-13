import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openPlanner } from './helpers';

const scan = (page: Page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

test('Add trip dialog: validates, closes with Escape and returns focus', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  const add = page.getByRole('button', { name: 'Add trip' });
  await add.click();
  const dialog = page.getByRole('dialog', { name: 'Add a trip' });
  await expect(dialog.getByLabel('Departure date', { exact: true })).toBeFocused();

  await dialog.getByLabel('Departure date', { exact: true }).fill('01/04/2022');
  await dialog.getByLabel('Return date', { exact: true }).fill('10/04/2022');
  await dialog.getByRole('button', { name: 'Save trip' }).click();
  await expect(dialog.getByRole('alert')).toContainText('12 Mar 2022 to 21 May 2022');
  await expect(dialog.getByLabel('Return date', { exact: true })).toHaveValue('10/04/2022');
  expect((await scan(page)).violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(add).toBeFocused();
});

test('Import dialog previews before saving and has no a11y violations', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Import trips' }).click();
  const dialog = page.getByRole('dialog', { name: 'Import trips' });
  await dialog.getByLabel('Paste your trips').fill('12/03/2022, 21/05/2022\nnonsense');
  await expect(dialog.getByRole('list', { name: 'Preview' })).toContainText('Line 2');
  expect((await scan(page)).violations).toEqual([]);
  await dialog.getByRole('button', { name: 'Import 1 trip' }).click();
  await expect(page.getByText('Imported 1 trip.')).toBeVisible();
});

test('trips persist across a reload when remembered', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('switch', { name: /Remember on this device/ }).check();
  await page.getByRole('button', { name: 'Add your first trip' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add a trip' });
  await dialog.getByLabel('Departure date', { exact: true }).fill('12/03/2022');
  await dialog.getByLabel('Return date', { exact: true }).fill('21/05/2022');
  await dialog.getByRole('button', { name: 'Save trip' }).click();
  await page.goto('/');
  await expect(page.getByRole('main').getByRole('listitem').first()).toContainText('12 Mar 2022');
});

for (const [name, size] of [
  ['mobile', { width: 375, height: 740 }],
  ['tablet', { width: 768, height: 1024 }],
] as const) {
  test(`${name}: no horizontal scroll with trips and dialogs open`, async ({ page }) => {
    await page.setViewportSize(size);
    await openPlanner(page);
    await page.getByRole('button', { name: 'Load example' }).first().click();
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(await overflow()).toBe(false);
    await page.getByRole('button', { name: 'Import trips' }).click();
    expect(await overflow()).toBe(false);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Add trip' }).click();
    expect(await overflow()).toBe(false);
    await expect(page.getByRole('dialog', { name: 'Add a trip' })).toBeInViewport({ ratio: 1 });
  });
}

test('deleting the last trip does not drop focus to the page body', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Import trips' }).click();
  await page.getByLabel('Paste your trips').fill('12/03/2022, 21/05/2022');
  await page.getByRole('button', { name: 'Import 1 trip' }).click();
  await page.getByRole('button', { name: /Delete trip 12 Mar 2022/ }).click();
  await page.getByRole('button', { name: 'Delete trip', exact: true }).click();
  await expect(page.getByText('Trip deleted')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
});
