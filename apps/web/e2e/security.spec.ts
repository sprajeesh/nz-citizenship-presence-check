import { expect, test } from '@playwright/test';
import { openPlanner } from './helpers';

test('pages carry security headers and a nonce-based CSP', async ({ request }) => {
  const res = await request.get('/');
  const h = res.headers();
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['permissions-policy']).toContain('camera=()');
  expect(h['strict-transport-security']).toContain('max-age=');
  const csp = h['content-security-policy'] ?? '';
  expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
  expect(csp).toContain(`frame-ancestors 'none'`);
});

test('the app hydrates and works with the CSP enforced', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) violations.push(m.text());
  });
  page.on('pageerror', (e) => violations.push(e.message));

  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await expect(page.getByRole('status').first()).toContainText('10 Apr to 13 Jun 2027');
  expect(violations).toEqual([]);
});
