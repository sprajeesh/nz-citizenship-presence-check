import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

export type VerdictCardProps = {
  tone: 'ok' | 'warn' | 'bad';
  headline: string;
  detail?: string;
};

const TONE = {
  ok: {
    box: 'border-ok bg-ok-bg',
    icon: <CheckCircle2 size={20} />,
    text: 'text-ok',
    label: 'Presence met',
  },
  warn: {
    box: 'border-warn bg-warn-bg',
    icon: <AlertTriangle size={20} />,
    text: 'text-warn',
    label: 'Presence met, thin margin',
  },
  bad: {
    box: 'border-bad bg-bad-bg',
    icon: <XCircle size={20} />,
    text: 'text-bad',
    label: 'Presence not met yet',
  },
} as const;

export function VerdictCard({ tone, headline, detail }: VerdictCardProps) {
  const t = TONE[tone];
  return (
    <section
      aria-labelledby="verdict-heading"
      className={cn('rounded-card border p-5 sm:p-6', t.box)}
    >
      <div className={cn('flex items-center gap-2 text-sm font-semibold', t.text)}>
        <span aria-hidden="true">{t.icon}</span>
        <h3 id="verdict-heading">{t.label}</h3>
      </div>
      <p className="mt-2 text-xl font-semibold leading-snug" role="status">
        {headline}
      </p>
      {detail ? <p className="mt-2 text-sm text-muted">{detail}</p> : null}
    </section>
  );
}
