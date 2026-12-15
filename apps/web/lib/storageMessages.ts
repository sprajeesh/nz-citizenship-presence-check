import type { StorageProblem } from '@/containers/PlannerContainer/usePlannerState';

/** What the user sees for each saving or loading problem, and what they can do next. */
export const STORAGE_MESSAGES: Record<StorageProblem, { tone: 'warn' | 'bad'; text: string }> = {
  unreadable: {
    tone: 'warn',
    text: 'The plan saved on this device could not be read, so it has been set aside and not overwritten. You can start again or restore a backup. “Clear all data” removes the set-aside copy too.',
  },
  newer: {
    tone: 'warn',
    text: 'The plan saved on this device was written by a newer version of this app, so it was not loaded. It has been set aside and not overwritten.',
  },
  'bad-link': {
    tone: 'warn',
    text: 'The plan in this link could not be read, so it was ignored. Ask for the link again, or restore a backup.',
  },
  quota: {
    tone: 'bad',
    text: 'This browser has no space left to save your plan, so your latest changes are kept for this visit only. Download a backup to keep them.',
  },
  unavailable: {
    tone: 'bad',
    text: 'This browser is blocking saved site data (for example in private browsing), so “Remember on this device” cannot work. Your plan stays in the page and the link; download a backup to keep it.',
  },
  'clear-failed': {
    tone: 'bad',
    text: 'Your plan was cleared from the page, but this browser would not confirm the saved copy was removed. Clear this site’s data in your browser settings.',
  },
};
