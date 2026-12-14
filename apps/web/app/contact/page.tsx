import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '@/components/Card/Card';
import { InfoPageShell } from '@/components/InfoPageShell/InfoPageShell';
import { GITHUB_ISSUES_URL, GITHUB_NEW_ISSUE_URL } from '@/lib/links';

export const metadata: Metadata = {
  title: 'Contact us | Kiwi Citizen Planner',
  description:
    'Report a problem, suggest an improvement or flag a rule that looks wrong in Kiwi Citizen Planner.',
};

const linkClass = 'font-medium text-accent underline hover:text-accent-hover';

export default function ContactPage() {
  return (
    <InfoPageShell
      path="/contact"
      title="Contact us"
      subtitle="Found a bug, a rule that looks wrong, or an idea to make the planner better? Tell us."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Report a problem" className="lg:col-span-2">
          <p className="max-w-3xl">
            Something not working, or a result that does not match your records? Open an issue and
            describe what you did and what you expected. A screenshot or the steps to repeat it help
            most.
          </p>
          <p className="mt-4">
            <a
              href={GITHUB_NEW_ISSUE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-control items-center rounded-control bg-accent px-4 text-sm font-medium text-accent-contrast hover:bg-accent-hover"
            >
              Open an issue on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </Card>
        <Card title="Suggest an improvement">
          <p>
            Ideas for new checks, clearer wording or a better layout are welcome. You can also{' '}
            <a
              href={GITHUB_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              browse existing issues
              <span className="sr-only"> (opens in a new tab)</span>
            </a>{' '}
            to add your support.
          </p>
        </Card>
        <Card title="Please leave your dates out" className="lg:col-span-3">
          <p className="max-w-3xl">
            Issues on GitHub are public. Do not include your residence start date, trips, passport
            or immigration details. Describe the problem in general terms, or use made-up dates that
            show the same result. The planner itself never sends your dates anywhere.
          </p>
        </Card>
        <Card title="Questions about your own case" className="lg:col-span-3">
          <p className="max-w-3xl">
            We cannot give legal advice or assess an application. For questions about your own
            situation, contact Immigration New Zealand or the Department of Internal Affairs. For
            how the planner counts days, see the{' '}
            <Link href="/faq" data-carry-plan className={linkClass}>
              FAQ
            </Link>
            .
          </p>
        </Card>
      </div>
    </InfoPageShell>
  );
}
