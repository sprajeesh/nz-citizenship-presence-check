/** Official guidance. Also cited in docs/rules.md, where the citation is still to be verified. */
export const GOVT_NZ_PRESENCE_URL =
  'https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/';

/** DIA's official eligibility check on govt.nz. Checked 17 Dec 2026. */
export const GOVT_NZ_ELIGIBILITY_CHECK_URL =
  'https://www.govt.nz/check-your-eligibility-for-citizenship/';

/** The Office of the Privacy Commissioner. Checked 15 Dec 2026. */
export const PRIVACY_COMMISSIONER_URL = 'https://www.privacy.org.nz/';

/**
 * Reminder shown wherever a date is presented. Footer.tsx renders the same words with a link, and
 * README.md and docs/rules.md repeat them by hand.
 */
export const CALCULATOR_DISCLAIMER =
  'Any eligibility date shown is only a calculation: double-check it in the official NZ presence calculator before you start your application.';

/** The site-wide disclaimer: shown in the footer and repeated in the printed report. */
export const SITE_DISCLAIMER =
  'Planning aid only. This is not an official government service, legal advice or an official assessment, and it checks physical presence only: other requirements apply. Any eligibility date shown is an estimate from what you entered and the counting settings you chose, and a safety buffer is your own planning aid, not a government requirement. Double-check it in the official NZ presence calculator before you start your application. The rules may change (a citizenship test is planned for late 2027). Confirm with Immigration New Zealand or the Department of Internal Affairs before you apply. Your dates are never sent to a server: the Privacy page explains what is stored and where.';

/** Heading and body of the "how this differs from DIA's check" note, shown in the footer and the printed report. */
export const DIA_DIFFERENCE_HEADING = "How this differs from DIA's eligibility check.";
export const DIA_DIFFERENCE_TEXT =
  'The official self-check gives an indicator of whether you meet the requirements today (it may point you to a separate presence check), and if it cannot confirm that it shows a message instead of a date. This planner works forward: it tests possible application dates, shows each 12-month period, the window you could apply in and a safer date inside it, and lets you try planned trips. It covers physical presence only and runs in your browser. Run the official check before you apply.';

/** Where feedback goes. The planner has no backend, so there is no contact form or email address. */
export const GITHUB_ISSUES_URL =
  'https://github.com/sprajeesh/nz-citizenship-presence-check/issues';
export const GITHUB_NEW_ISSUE_URL = `${GITHUB_ISSUES_URL}/new`;
