import { CircleAlert, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type CalloutTone = 'warn' | 'bad';

const TONES: Record<CalloutTone, string> = {
  warn: 'bg-warn-bg text-warn',
  bad: 'bg-bad-bg font-medium text-bad',
};

export type CalloutProps = {
  tone?: CalloutTone;
  id?: string;
  /** Announce immediately (errors the user must act on). */
  alert?: boolean;
  children: ReactNode;
};

/** Tinted message box with an icon, so colour is never the only signal. */
export function Callout({ tone = 'warn', id, alert, children }: CalloutProps) {
  const Icon = tone === 'bad' ? TriangleAlert : CircleAlert;
  return (
    <p
      id={id}
      role={alert ? 'alert' : undefined}
      className={cn('flex items-start gap-2 rounded-control p-3 text-sm', TONES[tone])}
    >
      <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
