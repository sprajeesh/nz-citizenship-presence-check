import Link from 'next/link';
import { BrandMark, BrandName } from '@/components/BrandMark/BrandMark';
import { TextLink } from '@/components/TextLink/TextLink';
import { GOVT_NZ_PRESENCE_URL } from '@/lib/links';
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
        Planning aid only. This is not legal advice or an official assessment. Any eligibility date
        shown is only a calculation: double-check it in the official NZ presence calculator before
        you start your application. The rules may change (a citizenship test is planned for late
        2027). Confirm with Immigration New Zealand or the Department of Internal Affairs before you
        apply. Your dates stay in your browser and are never sent to a server.
      </p>
      <TextLink href={GOVT_NZ_PRESENCE_URL} external className="mt-2 min-h-control">
        Official guidance on govt.nz
      </TextLink>
    </footer>
  );
}
