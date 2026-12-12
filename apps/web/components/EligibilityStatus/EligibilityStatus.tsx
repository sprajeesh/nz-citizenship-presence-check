import { AlertTriangle, CheckCircle2, CircleDashed, Hourglass, XCircle } from 'lucide-react';
import type { PresenceStatus, Tone } from '@/lib/dashboard';
import { cn } from '@/lib/cn';

const ICONS: Record<PresenceStatus, React.ReactNode> = {
  insufficient: <CircleDashed size={16} />,
  'not-yet': <XCircle size={16} />,
  approaching: <Hourglass size={16} />,
  satisfied: <CheckCircle2 size={16} />,
  attention: <AlertTriangle size={16} />,
};

const TONES: Record<Tone, string> = {
  ok: 'bg-ok-bg text-ok',
  warn: 'bg-warn-bg text-warn',
  bad: 'bg-bad-bg text-bad',
  neutral: 'bg-surface-2 text-muted',
};

export type EligibilityStatusProps = { status: PresenceStatus; tone: Tone; label: string };

/** Status pill: icon plus words, so colour is never the only signal. */
export function EligibilityStatus({ status, tone, label }: EligibilityStatusProps) {
  return (
    <span
      data-status={status}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold',
        TONES[tone],
      )}
    >
      <span aria-hidden="true">{ICONS[status]}</span>
      {label}
    </span>
  );
}
