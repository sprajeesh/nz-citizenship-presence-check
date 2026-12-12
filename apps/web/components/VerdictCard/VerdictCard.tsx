import { AlertTriangle, CheckCircle2, Copy, XCircle } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { cn } from '@/lib/cn';

export type VerdictCardProps = {
  tone: 'ok' | 'warn' | 'bad';
  headline: string;
  detail?: string;
  copied?: boolean;
  onCopy: () => void;
};

const TONE = {
  ok: {
    box: 'border-ok bg-ok-bg',
    icon: <CheckCircle2 size={20} />,
    text: 'text-ok',
    label: 'Eligible',
  },
  warn: {
    box: 'border-warn bg-warn-bg',
    icon: <AlertTriangle size={20} />,
    text: 'text-warn',
    label: 'Eligible, thin margin',
  },
  bad: {
    box: 'border-bad bg-bad-bg',
    icon: <XCircle size={20} />,
    text: 'text-bad',
    label: 'Not eligible yet',
  },
} as const;

export function VerdictCard({ tone, headline, detail, copied, onCopy }: VerdictCardProps) {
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
      <div className="mt-4">
        <Button variant="secondary" icon={<Copy size={16} />} onClick={onCopy}>
          {copied ? 'Copied' : 'Copy summary'}
        </Button>
      </div>
    </section>
  );
}
