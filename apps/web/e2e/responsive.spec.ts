import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openPlanner } from './helpers';

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 667 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

const scan = (page: Page) =>
  new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();

/** Anything wider than the viewport, other than inside a deliberately scrolling region. */
async function overflowing(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    if (document.documentElement.scrollWidth > vw) out.push('document scrolls horizontally');
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      let clipped = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ox = getComputedStyle(a).overflowX;
        if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') {
          clipped = true; // a deliberate scroller or clip: its content may exceed the viewport
          break;
        }
      }
      if (clipped) continue;
      if (r.right > vw + 1 || r.left < -1) {
        out.push(
          `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} [${Math.round(r.left)},${Math.round(r.right)}]`,
        );
      }
    }
    return out.slice(0, 8);
  });
}

/** Visible interactive controls smaller than 24px (WCAG 2.5.8 minimum) or 44px (our target). */
async function smallTargets(page: Page, min: number) {
  return page.evaluate((min) => {
    const out: string[] = [];
    const sel =
      'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button]';
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      if (el.closest('[inert]') || el.classList.contains('sr-only')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < min || r.width < min) {
        const name = el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30);
        out.push(
          `${el.tagName.toLowerCase()} "${name}" ${Math.round(r.width)}x${Math.round(r.height)}`,
        );
      }
    }
    return out;
  }, min);
}

for (const vp of VIEWPORTS) {
  test.describe(`${vp.width}px`, () => {
    test.use({ viewport: vp, hasTouch: vp.width < 1024 });

    test('empty planner: no overflow, no a11y violations', async ({ page }) => {
      await openPlanner(page);
      expect(await overflowing(page)).toEqual([]);
      expect((await scan(page)).violations).toEqual([]);
    });

    test('populated planner: no overflow, targets >= 24px, no violations', async ({ page }) => {
      await openPlanner(page);
      await page.getByRole('button', { name: 'Load example' }).first().click();
      await expect(page.getByRole('button', { name: /^14 June 2027/ })).toBeVisible();
      expect(await overflowing(page)).toEqual([]);
      expect(await smallTargets(page, 24)).toEqual([]);
      expect((await scan(page)).violations).toEqual([]);
    });

    test('dialogs fit the viewport and keep actions visible', async ({ page }) => {
      await openPlanner(page);
      await page.getByRole('button', { name: 'Load example' }).first().click();
      for (const [open, name, action] of [
        ['Add trip', 'Add a trip', 'Save trip'],
        ['Import trips', 'Import trips', 'Cancel'],
      ] as const) {
        await page.getByRole('button', { name: open }).click();
        const dialog = page.getByRole('dialog', { name });
        await expect(dialog).toBeVisible();
        await dialog.evaluate((d) => Promise.all(d.getAnimations().map((a) => a.finished)));
        const box = (await dialog.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);
        await expect(dialog.getByRole('button', { name: action })).toBeInViewport();
        expect(await overflowing(page)).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
      }
    });
  });
}

test('print output shows the summary only and avoids page-splitting rows', async ({ page }) => {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await page.emulateMedia({ media: 'print' });
  const summary = page.getByRole('article', { name: 'Printable summary' });
  await expect(summary).toBeVisible();
  await expect(summary.getByRole('heading', { name: 'How this was calculated' })).toBeVisible();
  await expect(
    summary.getByRole('heading', { name: /Five-year presence breakdown/ }),
  ).toBeVisible();
  await expect(page.getByRole('banner')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Add trip' })).toBeHidden();
  await expect(page.getByRole('button', { name: /Reset|Clear/ }).first()).toBeHidden();
  expect(
    await summary
      .locator('tr')
      .first()
      .evaluate((el) => getComputedStyle(el).breakInside),
  ).toBe('avoid');
});

test('reduced motion removes dialog transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await page.getByRole('button', { name: 'Add trip' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add a trip' });
  await expect(dialog).toBeVisible();
  const ms = await dialog.evaluate(
    (d) => parseFloat(getComputedStyle(d).transitionDuration) * 1000,
  );
  expect(ms).toBeLessThan(1);
});

for (const width of [390, 420, 480]) {
  test(`calendar header at ${width}px: heading and four 44px nav buttons, no overlap`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await openPlanner(page);
    await page.getByRole('button', { name: 'Load example' }).first().click();
    const heading = page.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/ }).last();
    await expect(heading).toBeVisible();
    const boxes = [heading];
    for (const n of ['Previous year', 'Previous month', 'Next month', 'Next year']) {
      const b = page.getByRole('button', { name: n });
      await expect(b).toBeVisible();
      const box = (await b.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      boxes.push(b);
    }
    const rects = await Promise.all(boxes.map((l) => l.boundingBox()));
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!;
        const b = rects[j]!;
        const overlap =
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height;
        expect(overlap, `${i} overlaps ${j}`).toBe(false);
      }
  });
}
