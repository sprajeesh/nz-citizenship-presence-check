import type { ReactNode } from 'react';
import Link from 'next/link';
import { ApplicationHeader } from '@/components/ApplicationHeader/ApplicationHeader';
import { Footer } from '@/components/Footer/Footer';

export type InfoPageShellProps = {
  /** Path of this page, e.g. `/about`. */
  path: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** Shared frame for the About, FAQ and Contact pages: header, branded backdrop, page title, content, footer. */
export function InfoPageShell({ path, title, subtitle, children }: InfoPageShellProps) {
  return (
    <div className="kcp-info-bg">
      <a
        href="#main"
        data-scroll-to="main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-contrast"
      >
        Skip to content
      </a>
      <ApplicationHeader variant="page" current={path} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-[72rem] px-4 py-8 focus:outline-none sm:px-6 sm:py-12"
      >
        <Link
          href="/"
          data-carry-plan
          className="text-sm font-medium text-accent hover:text-accent-hover"
        >
          ← Back to the planner
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </main>
      <Footer current={path} />
    </div>
  );
}
