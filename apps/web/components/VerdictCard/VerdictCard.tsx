import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '@/components/Card/Card';
import { cn } from '@/lib/cn';

export type VerdictCardProps = {
  tone: 'ok' | 'warn' | 'bad';
  headline: string;
  detail?: string;
};

const TONE = {
  ok: {
    icon: <CheckCircle2 size={20} />,
    text: 'text-ok',
    label: 'Presence met',
  },
  warn: {
    icon: <AlertTriangle size={20} />,
    text: 'text-warn',
    label: 'Presence met, thin margin',
  },
  bad: {
    icon: <XCircle size={20} />,
    text: 'text-bad',
    label: 'Presence not met yet',
  },
} as const;

export function VerdictCard({ tone, headline, detail }: VerdictCardProps) {
  const t = TONE[tone];
  return (
    <Card aria-labelledby="verdict-heading" tone={tone} tinted>
      <div className={cn('flex items-center gap-2 text-sm font-semibold', t.text)}>
        <span aria-hidden="true">{t.icon}</span>
        <h3 id="verdict-heading">{t.label}</h3>
      </div>
      <p className="mt-2 text-xl font-semibold leading-snug" role="status">
        {headline}
      </p>
      {detail ? <p className="mt-2 text-sm text-muted">{detail}</p> : null}
    </Card>
  );
}
