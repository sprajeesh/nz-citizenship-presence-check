import AxeBuilder from '@axe-core/playwright';
import { expect as baseExpect, test } from '@playwright/test';

// `next dev` compiles each route on first visit, which can exceed the default 5s under load.
const expect = baseExpect.configure({ timeout: 20_000 });

const PAGES = [
  { path: '/about', link: 'About', heading: 'About Kiwi Citizen Planner' },
  { path: '/faq', link: 'FAQ', heading: 'Frequently asked questions' },
  { path: '/privacy', link: 'Privacy', heading: 'Privacy' },
  { path: '/contact', link: 'Contact us', heading: 'Contact us' },
] as const;

test('header and footer link to About, FAQ, Privacy and Contact us from the planner', async ({
  page,
}) => {
  await page.goto('/');
  for (const landmark of ['banner', 'contentinfo'] as const) {
    for (const { link, path } of PAGES) {
      await expect(page.getByRole(landmark).getByRole('link', { name: link })).toHaveAttribute(
        'href',
        path,
      );
    }
  }
  // A click that lands before the planner has hydrated does not navigate, so retry it.
  await expect(async () => {
    await page.getByRole('banner').getByRole('link', { name: 'FAQ' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Frequently asked questions' }),
    ).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole('contentinfo').getByRole('link', { name: 'About' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'About Kiwi Citizen Planner' }),
  ).toBeVisible();
});

test.describe('on a mobile viewport', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the header links are hidden and the footer links stay available', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('banner').getByRole('link', { name: 'FAQ' })).toBeHidden();
    for (const { link, path } of PAGES) {
      const footerLink = page.getByRole('contentinfo').getByRole('link', { name: link });
      await expect(footerLink).toBeVisible();
      await expect(footerLink).toHaveAttribute('href', path);
    }
  });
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

test('the plan survives a round trip through About and FAQ without remember', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await expect(page.getByRole('main').getByRole('listitem').first()).toContainText('12 Mar 2022');
  await expect.poll(() => page.evaluate(() => location.hash)).not.toBe('');
  const hash = await page.evaluate(() => location.hash);

  await page.getByRole('banner').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(new RegExp(`/about${hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  await page.getByRole('contentinfo').getByRole('link', { name: 'FAQ' }).click();
  await expect(page).toHaveURL(/\/faq#/);
  await page.getByRole('link', { name: 'Privacy and your data' }).click();
  expect(await page.evaluate(() => location.hash)).toBe(hash); // topic scroll leaves the plan alone
  // The skip link and "open in new tab" must not lose the plan either.
  await page.getByRole('link', { name: 'Skip to content' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  expect(await page.evaluate(() => location.hash)).toBe(hash);
  const about = page.getByRole('banner').getByRole('link', { name: 'About' });
  await about.dispatchEvent('pointerdown', { button: 1 });
  expect(await about.getAttribute('href')).toBe(`/about${hash}`);
  await page.getByRole('link', { name: '← Back to the planner' }).click();

  await expect(page.getByRole('main').getByRole('listitem').first()).toContainText('12 Mar 2022');
});
