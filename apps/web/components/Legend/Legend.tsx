import { AlertTriangle, Check, Star, X } from 'lucide-react';

const ITEMS = [
  { icon: <Check size={12} />, tone: 'bg-ok-bg text-ok border-ok', label: 'Eligible' },
  {
    icon: <AlertTriangle size={12} />,
    tone: 'bg-warn-bg text-warn border-warn',
    label: 'Thin margin (under 7 days)',
  },
  { icon: <X size={12} />, tone: 'bg-bad-bg text-bad border-bad/50', label: 'Not eligible' },
  {
    icon: null,
    tone: 'bg-na-bg border-border [background-image:repeating-linear-gradient(45deg,transparent_0_4px,var(--border)_4px_5px)]',
    label: 'Unavailable (abroad or before residence)',
  },
  {
    icon: <Star size={12} fill="currentColor" />,
    tone: 'bg-surface border-border',
    label: 'Best date',
  },
];

export function Legend() {
  return (
    <ul aria-label="Calendar legend" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
      {ITEMS.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 items-center justify-center rounded border ${item.tone}`}
          >
            {item.icon}
          </span>
          {item.label}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
        Planned trip
      </li>
    </ul>
  );
}
