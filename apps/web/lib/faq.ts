export type FaqItem = { id: string; question: string; answer: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

/** Plain-text answers. They describe the rules as implemented; see docs/rules.md. */
export const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'rules',
    title: 'The presence rule',
    items: [
      {
        id: 'what-rule',
        question: 'What rule does the planner check?',
        answer:
          'For citizenship by grant you need at least 240 days in New Zealand in each of the five 12-month periods before you apply, and at least 1,350 days across all five.',
      },
      {
        id: 'periods',
        question: 'How are the five 12-month periods counted?',
        answer:
          'Backwards from your application date. Period 1 is the 12 months ending on that date, period 2 is the 12 months before that, and so on. Every period must pass, and the total must pass too.',
      },
      {
        id: 'margin',
        question: 'What does "margin" mean?',
        answer:
          'The number of spare days you have: the smaller of how far your weakest period is above 240 and how far your total is above 1,350. A margin of zero or more means you meet the rule on that date.',
      },
      {
        id: 'edge-days',
        question: 'Do the days I leave and return count?',
        answer:
          'By default both count as days in New Zealand, and only the days strictly between are absent. Immigration New Zealand does not fully publish how it treats these edge days, so Settings has a strict option that counts the departure day as absent. Strict counting can only lower your margin.',
      },
      {
        id: 'visa-start',
        question: 'Why do I enter a residence start date?',
        answer:
          'Days before your residence visa started do not count towards the rule, so the planner ignores them.',
      },
    ],
  },
  {
    id: 'using',
    title: 'Using the planner',
    items: [
      {
        id: 'planned-trips',
        question: 'Can I add trips I have not taken yet?',
        answer:
          'Yes. Planned trips count exactly like past trips, so you can see how a holiday would change your earliest date to apply.',
      },
      {
        id: 'best-date',
        question: 'How is the suggested application date chosen?',
        answer:
          'The headline result follows the earliest window of dates on which you meet the rule. Within a window, the best date is the one with the biggest margin, nudged away from the window edges.',
      },
      {
        id: 'what-if',
        question: 'Can I see what a trip would do to my result?',
        answer:
          'Yes. The what-if and travel impact tools show how a trip of a given length changes your eligibility and your earliest date.',
      },
      {
        id: 'print',
        question: 'Can I keep or print my results?',
        answer:
          'Yes. You can print a summary, copy a link to your plan, import trips from a pasted list, or download a backup file and restore it later.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy and your data',
    items: [
      {
        id: 'where-data',
        question: 'Where are my dates stored?',
        answer:
          'In your browser only. Your plan lives in the page address after the # sign, and in local storage only if you turn on “Remember on this device”. Files you download (a backup) or print are yours to keep safe. There is no account and no database. The privacy page has the full list.',
      },
      {
        id: 'sent',
        question: 'Are my dates sent to a server?',
        answer:
          'No. Everything is calculated in your browser. The server only delivers the page and a health check. The part of a web address after the # is never sent to a server, which is why your plan can live there.',
      },
      {
        id: 'share',
        question: 'Is it safe to share my link?',
        answer:
          'Your plan is inside the link, so anyone who has the link can read your travel dates. Share it only with people you trust.',
      },
    ],
  },
  {
    id: 'limits',
    title: 'Limits and next steps',
    items: [
      {
        id: 'official',
        question: 'Is this an official assessment?',
        answer:
          'No. It is a planning aid, not legal advice. Immigration New Zealand and the Department of Internal Affairs decide applications.',
      },
      {
        id: 'rules-change',
        question: 'Could the rules change?',
        answer:
          'Yes. A citizenship test is planned for late 2027, and other requirements apply beyond physical presence. Check current guidance before you apply.',
      },
      {
        id: 'other-requirements',
        question: 'Does meeting the presence rule mean I can apply?',
        answer:
          'Not necessarily. Presence is only one requirement. Others, such as good character and your residence status, are outside what this tool checks.',
      },
    ],
  },
];
