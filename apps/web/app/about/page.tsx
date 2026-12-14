import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '@/components/Card/Card';
import { InfoPageShell } from '@/components/InfoPageShell/InfoPageShell';
import { GOVT_NZ_PRESENCE_URL } from '@/lib/links';

export const metadata: Metadata = {
  title: 'About | Kiwi Citizen Planner',
  description:
    'What Kiwi Citizen Planner checks, who it is for, how it works, and what it does not do.',
};

export default function AboutPage() {
  return (
    <InfoPageShell
      path="/about"
      title="About Kiwi Citizen Planner"
      subtitle="A free planner for the physical presence rule in New Zealand citizenship by grant."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="What it does" className="lg:col-span-2">
          <p className="max-w-3xl">
            You enter when your residence started and the trips you have taken or plan to take. The
            planner counts your days in New Zealand in each of the five 12-month periods before an
            application date, checks them against the rule (240 days in every period and 1,350 in
            total), and suggests the dates when you would meet it.
          </p>
        </Card>
        <Card title="Who it is for">
          <p>
            Permanent residents working out when they can apply for citizenship, and anyone deciding
            whether a trip abroad is worth the wait it might add.
          </p>
        </Card>
        <Card title="How it works" className="lg:col-span-2">
          <ol className="max-w-3xl list-decimal space-y-2 pl-5">
            <li>Add your residence start date and your trips.</li>
            <li>See whether you pass today, and which period is the tightest.</li>
            <li>Find the earliest window of dates when you would pass.</li>
            <li>Try a planned trip to see how it moves that date.</li>
          </ol>
        </Card>
        <Card title="Your privacy">
          <p>
            There is no account and no backend. Results are computed in your browser, and your dates
            are never sent to a server.
          </p>
        </Card>
        <Card title="What it does not do" className="lg:col-span-3">
          <p className="max-w-3xl">
            It is a planning aid, not legal advice or an official assessment, and it checks physical
            presence only. Other requirements, such as good character, are not covered, and the
            rules may change. Confirm with Immigration New Zealand or the Department of Internal
            Affairs before you apply. Official guidance is on{' '}
            <a
              href={GOVT_NZ_PRESENCE_URL}
              rel="noopener noreferrer"
              className="font-medium text-accent underline hover:text-accent-hover"
            >
              govt.nz
            </a>
            .
          </p>
        </Card>
      </div>
      <p className="mt-8">
        Questions about how the rule is counted? Read the{' '}
        <Link href="/faq" className="font-medium text-accent underline hover:text-accent-hover">
          FAQ
        </Link>
        .
      </p>
    </InfoPageShell>
  );
}
