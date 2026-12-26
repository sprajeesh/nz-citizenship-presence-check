import type { Metadata } from 'next';
import { Card } from '@/components/Card/Card';
import { LinkButton } from '@/components/LinkButton/LinkButton';
import { TextLink } from '@/components/TextLink/TextLink';
import { InfoPageShell } from '@/components/InfoPageShell/InfoPageShell';
import { BRAND_NAME } from '@/lib/brand';
import { pageMetadata } from '@/lib/seo';
import { GITHUB_ISSUES_URL, GITHUB_NEW_ISSUE_URL } from '@/lib/links';

export const metadata: Metadata = pageMetadata({
  title: 'Contact us',
  description: `Report a problem, suggest an improvement or flag a rule that looks wrong in ${BRAND_NAME}.`,
  path: '/contact',
});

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
            <LinkButton
              title="Report a problem on the public GitHub page (opens in a new tab)"
              href={GITHUB_NEW_ISSUE_URL}
              external
              variant="primary"
            >
              Open an issue on GitHub
            </LinkButton>
          </p>
        </Card>
        <Card title="Suggest an improvement">
          <p>
            Ideas for new checks, clearer wording or a better layout are welcome. You can also{' '}
            <TextLink href={GITHUB_ISSUES_URL} external>
              browse existing issues
            </TextLink>{' '}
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
            <TextLink href="/faq" data-carry-plan>
              FAQ
            </TextLink>
            .
          </p>
        </Card>
      </div>
    </InfoPageShell>
  );
}
