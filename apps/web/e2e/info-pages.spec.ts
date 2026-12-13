import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/about', link: 'About', heading: 'About Kiwi Citizen Planner' },
  { path: '/faq', link: 'FAQ', heading: 'Frequently asked questions' },
] as const;

test('header and footer link to About and FAQ from the planner', async ({ page }) => {
  await page.goto('/');
  for (const landmark of ['banner', 'contentinfo'] as const) {
    for (const { link, path } of PAGES) {
      await expect(page.getByRole(landmark).getByRole('link', { name: link })).toHaveAttribute(
        'href',
        path,
      );
    }
  }
  await page.getByRole('banner').getByRole('link', { name: 'FAQ' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Frequently asked questions' }),
  ).toBeVisible();
  await page.getByRole('contentinfo').getByRole('link', { name: 'About' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'About Kiwi Citizen Planner' }),
  ).toBeVisible();
});

for (const scheme of ['light', 'dark'] as const) {
  for (const { path, heading } of PAGES) {
    test(`${path} has no accessibility violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(result.violations).toEqual([]);
    });
  }
}

test('pages do not scroll sideways at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const { path } of PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('an FAQ answer opens from its question', async ({ page }) => {
  await page.goto('/faq');
  const answer = page.getByText(/at least 240 days in New Zealand in each/);
  await expect(answer).toBeHidden();
  await page.getByText('What rule does the planner check?').click();
  await expect(answer).toBeVisible();
});
