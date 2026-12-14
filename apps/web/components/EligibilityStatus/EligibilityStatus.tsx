import { AlertTriangle, CheckCircle2, CircleDashed, Hourglass, XCircle } from 'lucide-react';
import type { PresenceStatus, Tone } from '@/lib/dashboard';
import { Badge } from '@/components/Badge/Badge';

const ICONS: Record<PresenceStatus, React.ReactNode> = {
  insufficient: <CircleDashed size={16} />,
  'not-yet': <XCircle size={16} />,
  approaching: <Hourglass size={16} />,
  satisfied: <CheckCircle2 size={16} />,
  attention: <AlertTriangle size={16} />,
};

export type EligibilityStatusProps = { status: PresenceStatus; tone: Tone; label: string };

/** Status pill: icon plus words, so colour is never the only signal. */
export function EligibilityStatus({ status, tone, label }: EligibilityStatusProps) {
  return (
    <Badge data-status={status} tone={tone} size="md" icon={ICONS[status]}>
      {label}
    </Badge>
  );
}
