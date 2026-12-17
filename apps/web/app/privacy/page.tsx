import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Card } from '@/components/Card/Card';
import { InfoPageShell } from '@/components/InfoPageShell/InfoPageShell';
import { TextLink } from '@/components/TextLink/TextLink';
import { BRAND_NAME } from '@/lib/brand';
import { pageMetadata } from '@/lib/seo';
import { PRIVACY_COMMISSIONER_URL } from '@/lib/links';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy',
  description: `What ${BRAND_NAME} collects, where it is kept, who can see it, and how to remove it.`,
  path: '/privacy',
});

/** Kept in step with docs/architecture.md#privacy-and-data-flow. Update both together. */
const PRIVACY_REVIEWED = '15 December 2026';

function List({ children }: { children: ReactNode }) {
  return <ul className="max-w-3xl list-disc space-y-2 pl-5">{children}</ul>;
}

export default function PrivacyPage() {
  return (
    <InfoPageShell
      path="/privacy"
      title="Privacy"
      subtitle="What this planner holds about you, where it is kept, who can see it, and how to remove it."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="In short" className="lg:col-span-2">
          <p className="max-w-3xl">
            Your dates are used only in your browser to work out your results. They are not sent to
            the planner&apos;s server, there is no account, and nothing is shared with other
            companies. They can still be seen by anyone who can see your screen, your browser
            profile, your web address or a file or link you share, as explained below. Reviewed{' '}
            {PRIVACY_REVIEWED}.
          </p>
        </Card>
        <Card title="What it collects">
          <List>
            <li>Your residence visa start date.</li>
            <li>The departure and return dates of your trips, past and planned.</li>
            <li>Your planner settings: counting mode, safety buffer and window length.</li>
          </List>
          <p className="mt-3 max-w-3xl">
            It does not ask for your name, contact details, passport or visa number, or where you
            travelled.
          </p>
        </Card>
        <Card title="Why it needs them">
          <p className="max-w-3xl">
            To count your days in New Zealand in each 12-month period and suggest when you could
            apply. Nothing else is done with them: no profiling, advertising or analytics.
          </p>
        </Card>
        <Card title="Is it optional?" className="lg:col-span-2">
          <p className="max-w-3xl">
            Yes. You choose what to enter. Without a residence start date the planner cannot work
            out any results. Without trips it assumes you were in New Zealand every day since then,
            so add every trip for an accurate result. You can try the example instead, which uses
            made-up dates.
          </p>
        </Card>
        <Card title="Where your dates are kept" className="lg:col-span-2">
          <List>
            <li>
              <strong>In the page.</strong> While the planner is open. Closing the tab forgets them
              unless one of the following applies.
            </li>
            <li>
              <strong>In the page address.</strong> Your plan is stored, compressed but not
              encrypted, after the # in the web address so you can bookmark or share it. Browsers do
              not send that part to servers, but anyone who sees the address bar, your bookmarks or
              history, or a link you give them can read your dates.
            </li>
            <li>
              <strong>In this browser, only if you turn on “Remember on this device”.</strong> It is
              off by default. The saved copy is not encrypted and can be read by anyone who uses
              your browser profile, and by browser extensions that can read site data. Do not turn
              it on for a shared or public computer.
            </li>
            <li>
              <strong>In files you create.</strong> A downloaded backup, a printed summary or a
              copied summary contains your dates. Where they go after that is up to you.
            </li>
          </List>
        </Card>
        <Card title="Who receives them">
          <p className="max-w-3xl">
            No one. The app makes no requests that carry your dates, uses no analytics or tracking,
            sets no cookies and loads nothing from other sites. Like any website, the host
            (Cloudflare) handles the ordinary details of a request for a page, such as your IP
            address and browser type, and may log the page address without the part after the #. The
            planner records nothing about what you enter.
          </p>
        </Card>
        <Card title="Links to other sites">
          <p className="max-w-3xl">
            Links marked with an arrow icon open official or other sites in a new tab. Those sites
            have their own privacy practices. The planner does not pass your dates to them. Please
            do not put your dates in a bug report: the Contact page links to a public GitHub page.
          </p>
        </Card>
        <Card title="Removing your information" className="lg:col-span-2">
          <List>
            <li>
              Use <strong>Reset and clear data</strong>, in your results summary or, before there is
              a summary, under Your data. After you confirm, it removes your dates and settings from
              the page, the page address and this browser, and turns off “Remember on this device”.
            </li>
            <li>
              To keep your plan but stop saving it here, turn off “Remember on this device”: the
              saved copy is deleted.
            </li>
            <li>
              The planner cannot reach files you downloaded, summaries you copied or printed, or
              links you already shared. Delete those yourself.
            </li>
            <li>
              Browser history or bookmarks may keep older addresses. Clear them in your browser if
              you need to.
            </li>
          </List>
        </Card>
        <Card title="Limits of these protections" className="lg:col-span-2">
          <p className="max-w-3xl">
            Nothing here is encrypted or password protected, and the planner cannot protect a device
            or browser that others can use. This notice describes how the app works today; it is
            written with the information privacy principles of the Privacy Act 2020 in mind (in
            particular principle 3, telling you what is collected and why, and principle 5, keeping
            it safe), but it is not a legal assessment or a statement of legal compliance. For
            privacy rights and complaints see the{' '}
            <TextLink href={PRIVACY_COMMISSIONER_URL} external>
              Office of the Privacy Commissioner
            </TextLink>
            .
          </p>
        </Card>
      </div>
    </InfoPageShell>
  );
}
