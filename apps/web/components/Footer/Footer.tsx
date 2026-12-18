import Link from 'next/link';
import { BrandMark, BrandName } from '@/components/BrandMark/BrandMark';
import { TextLink } from '@/components/TextLink/TextLink';
import { GOVT_NZ_ELIGIBILITY_CHECK_URL, GOVT_NZ_PRESENCE_URL, SITE_DISCLAIMER } from '@/lib/links';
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
      <p>{SITE_DISCLAIMER}</p>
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
      </p>
    </footer>
  );
}
