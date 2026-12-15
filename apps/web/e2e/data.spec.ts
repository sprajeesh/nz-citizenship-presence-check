import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect as baseExpect, test } from '@playwright/test';
import { openPlanner } from './helpers';

const expect = baseExpect.configure({ timeout: 20_000 });

async function loadExample(page: import('@playwright/test').Page) {
  await openPlanner(page);
  await page.getByRole('button', { name: 'Load example' }).first().click();
  await expect(page.getByRole('status').first()).toContainText('10 Apr to 13 Jun 2027');
}

test('a remembered plan survives a reload, and reset removes it for good', async ({ page }) => {
  await loadExample(page);
  await page.getByRole('switch', { name: /Remember on this device/ }).click();
  expect(await page.evaluate(() => localStorage.getItem('kcp:state'))).toContain('"v":1');

  // Start from a clean address so only local storage can bring the plan back.
  await page.goto('/');
  await expect(page.getByRole('textbox', { name: 'Residence visa start date' })).toHaveValue(
    '05/04/2019',
  );

  await page.getByRole('button', { name: 'Reset and clear data' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('textbox', { name: 'Residence visa start date' })).toHaveValue(
    '05/04/2019',
  );

  await page.getByRole('button', { name: 'Reset and clear data' }).click();
  await page.getByRole('button', { name: 'Clear all data' }).click();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.goto('/');
  await expect(page.getByRole('textbox', { name: 'Residence visa start date' })).toHaveValue('');
  await expect(page.getByRole('switch', { name: /Remember on this device/ })).not.toBeChecked();
});

test('unreadable saved data is reported and not overwritten', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('kcp:remember')) {
      localStorage.setItem('kcp:remember', '1');
      localStorage.setItem('kcp:state', '{broken');
    }
  });
  await openPlanner(page);
  await expect(page.getByTestId('inputs-column').getByRole('alert')).toContainText(
    'could not be read',
  );
  expect(await page.evaluate(() => localStorage.getItem('kcp:state:unreadable'))).toBe('{broken');
});

test('a backup downloads, restores after confirmation, and a bad file changes nothing', async ({
  page,
}) => {
  await loadExample(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download backup' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(
    /^kiwi-citizen-planner-backup-\d{4}-\d{2}-\d{2}\.json$/,
  );
  const path = await download.path();
  const doc = JSON.parse(await readFile(path, 'utf8'));
  expect(doc).toMatchObject({ kind: 'backup', version: 1, residenceStart: '2019-04-05' });

  // A malformed file is rejected and the plan is untouched.
  await page.getByRole('button', { name: 'Restore backup' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Backup file').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{nope'),
  });
  await expect(dialog.getByRole('alert')).toContainText('nothing was changed');
  await expect(dialog.getByRole('button', { name: 'Continue' })).toBeDisabled();

  // A valid file with different data needs confirmation before it replaces the plan.
  doc.residenceStart = '2020-02-02';
  doc.trips = [];
  await dialog.getByLabel('Backup file').setInputFiles({
    name: 'ok.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await dialog.getByRole('button', { name: 'Continue' }).click();
  await expect(dialog).toContainText('does not merge');
  await expect(page.getByRole('textbox', { name: 'Residence visa start date' })).toHaveValue(
    '05/04/2019',
  );
  await dialog.getByRole('button', { name: 'Replace my plan' }).click();
  await expect(page.getByRole('textbox', { name: 'Residence visa start date' })).toHaveValue(
    '02/02/2020',
  );
});
