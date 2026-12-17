import Link from 'next/link';
import { BrandMark, BrandName } from '@/components/BrandMark/BrandMark';
import { TextLink } from '@/components/TextLink/TextLink';
import {
  GOVT_NZ_ELIGIBILITY_CHECK_URL,
  GOVT_NZ_GRANT_URL,
  GOVT_NZ_PRESENCE_URL,
  IMMIGRATION_NZ_URL,
} from '@/lib/links';
import { SiteNav } from '@/components/SiteNav/SiteNav';

export type FooterProps = {
  /** Path of the page being shown, for the nav's current marker. */
  current?: string;
};

export function Footer({ current }: FooterProps) {
  return (
    <footer className="mx-auto mt-6 max-w-page border-t border-border px-4 pb-10 pt-6 text-sm text-muted sm:px-6 print:hidden">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          data-carry-plan
          className="inline-flex min-h-control items-center gap-2 font-medium text-text hover:text-accent"
        >
          <BrandMark size={24} />
          <span>
            <BrandName />
          </span>
        </Link>
        <SiteNav label="Footer" current={current} className="-mr-3" />
      </div>
      <p>
        Planning aid only. This is not an official government service, legal advice or an official
        assessment, and it checks physical presence only: other requirements apply. Any eligibility
        date shown is an estimate from what you entered and the counting settings you chose, and a
        safety buffer is your own planning aid, not a government requirement. Double-check it in the
        official NZ presence calculator before you start your application. The rules may change (a
        citizenship test is planned for late 2027). Confirm with Immigration New Zealand or the
        Department of Internal Affairs before you apply. Your dates are never sent to a server: the
        Privacy page explains what is stored and where.
      </p>
      <p className="mt-2">
        <strong className="font-medium text-text">
          How this differs from DIA&apos;s eligibility check.
        </strong>{' '}
        The official self-check gives an indicator of whether you meet the requirements today (it
        may point you to a separate presence check), and if it cannot confirm that it shows a
        message instead of a date. This planner works forward: it tests possible application dates,
        shows each 12-month period, the window you could apply in and a safer date inside it, and
        lets you try planned trips. It covers physical presence only and runs in your browser. Run
        the official check before you apply.
      </p>
      <p className="mt-2 flex flex-wrap gap-x-6">
        <TextLink href={GOVT_NZ_ELIGIBILITY_CHECK_URL} external className="min-h-control">
          Official DIA eligibility check
        </TextLink>
        <TextLink href={GOVT_NZ_PRESENCE_URL} external className="min-h-control">
          Official guidance on govt.nz
        </TextLink>
        <TextLink href={GOVT_NZ_GRANT_URL} external className="min-h-control">
          Applying for citizenship by grant
        </TextLink>
        <TextLink href={IMMIGRATION_NZ_URL} external className="min-h-control">
          Immigration New Zealand
        </TextLink>
      </p>
    </footer>
  );
}
