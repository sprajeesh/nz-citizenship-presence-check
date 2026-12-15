import type { ReactNode } from 'react';
import { Callout } from '@/components/Callout/Callout';
import { Card } from '@/components/Card/Card';

export type ErrorPanelProps = {
  title: string;
  /** What happened and what is safe, in plain words. Never an error message or stack trace. */
  children: ReactNode;
  /** The recovery actions, most helpful first. */
  actions: ReactNode;
};

/** What the user sees when part of the app fails: a calm message and ways to recover. */
export function ErrorPanel({ title, children, actions }: ErrorPanelProps) {
  return (
    <Card title={title} tone="bad" role="alert">
      <div className="flex flex-col gap-4">
        <Callout tone="warn">{children}</Callout>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">{actions}</div>
      </div>
    </Card>
  );
}
