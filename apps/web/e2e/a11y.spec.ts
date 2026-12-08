import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openPlanner } from './helpers';

const scan = (page: Page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme });

    test('empty state has no accessibility violations', async ({ page }) => {
      await openPlanner(page);
      expect((await scan(page)).violations).toEqual([]);
    });

    test('populated planner has no accessibility violations', async ({ page }) => {
      await openPlanner(page);
      await page.getByRole('button', { name: 'Load example' }).first().click();
      await page.getByRole('button', { name: /^14 June 2027/ }).click();
      const result = await scan(page);
      expect(result.violations).toEqual([]);
      expect(result.passes.length).toBeGreaterThan(10); // the scan really ran
    });
  });
}

test('the calendar is operable with the keyboard', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await page.getByRole('button', { name: /^12 May 2027/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: '13 May 2027' })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('heading', { name: '20 May 2027' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^20 May 2027/ })).toBeFocused();
});
