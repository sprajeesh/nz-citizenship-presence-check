import { CheckCircle2, CloudOff, ShieldCheck, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/Button/Button';

export type VerifyState = 'idle' | 'checking' | 'match' | 'mismatch' | 'unreachable';

export type VerifyStatusProps = { state: VerifyState; onVerify: () => void };

const MESSAGE: Record<
  Exclude<VerifyState, 'idle' | 'checking'>,
  { text: string; icon: React.ReactNode; cls: string }
> = {
  match: { text: 'Server result matches.', icon: <CheckCircle2 size={16} />, cls: 'text-ok' },
  mismatch: {
    text: 'Server result differs from this page. Please report it.',
    icon: <TriangleAlert size={16} />,
    cls: 'text-bad',
  },
  unreachable: {
    text: 'Server unreachable. The page keeps working without it.',
    icon: <CloudOff size={16} />,
    cls: 'text-muted',
  },
};

export function VerifyStatus({ state, onVerify }: VerifyStatusProps) {
  const message = state === 'idle' || state === 'checking' ? null : MESSAGE[state];
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button icon={<ShieldCheck size={16} />} onClick={onVerify} disabled={state === 'checking'}>
        {state === 'checking' ? 'Checking…' : 'Verify on server'}
      </Button>
      <p aria-live="polite" data-testid="verify-message" className="text-sm">
        {message ? (
          <span className={`inline-flex items-center gap-1 ${message.cls}`}>
            <span aria-hidden="true">{message.icon}</span>
            {message.text}
          </span>
        ) : null}
      </p>
    </div>
  );
}
