import type { Page } from '@playwright/test';
import { encodeState } from '../lib/state';
import { exampleState } from '../lib/testState';

/** The rules depend on today's date, so pin it. */
export const TODAY = new Date('2026-12-08T12:00:00');

export async function openPlanner(page: Page) {
  await page.clock.setFixedTime(TODAY);
  await page.goto('/');
}

/** Open the planner with the fixture plan already in the URL hash. */
export async function openPlannerWithPlan(page: Page) {
  await page.clock.setFixedTime(TODAY);
  await page.goto(`/#${encodeState(exampleState())}`);
}
