import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { RangeField } from '@/components/RangeField/RangeField';
import { Select } from '@/components/Select/Select';
import { Toggle } from '@/components/Toggle/Toggle';
import type { Settings } from '@/lib/state';

export type SettingsPanelProps = {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
};

const dayText = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

const MONTH_OPTIONS = [
  { value: 12, label: '12 months' },
  { value: 24, label: '24 months' },
  { value: 36, label: '36 months' },
];

/** Collapsed by default and visually quieter than the main inputs. */
export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <details className="group rounded-card border border-border bg-transparent">
      <summary className="flex min-h-control cursor-pointer list-none items-center gap-3 rounded-card px-5 py-2 text-sm font-semibold transition-colors duration-150 hover:bg-surface/60 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="text-muted">
          <SlidersHorizontal size={18} />
        </span>
        <span className="flex-1">
          Settings
          <span className="block text-sm font-normal text-muted">
            Calculation preferences. Defaults suit most people.
          </span>
        </span>
        <span
          aria-hidden="true"
          className="text-muted transition-transform duration-150 group-open:rotate-180"
        >
          <ChevronDown size={18} />
        </span>
      </summary>
      <div className="flex flex-col gap-5 border-t border-border px-5 py-5 sm:px-6">
        <Toggle
          label="Strict day counting"
          hint="When on, the day you leave counts as a day away. This can only lower your totals. Immigration NZ does not fully publish how departure and return days are treated, so this is your choice."
          checked={settings.strictCounting}
          onChange={(strictCounting) => onChange({ strictCounting })}
        />
        <RangeField
          label="Application safety margin"
          value={settings.buffer}
          min={0}
          max={14}
          onChange={(buffer) => onChange({ buffer })}
          display={dayText(settings.buffer)}
          valueText={dayText(settings.buffer)}
          scale={['0 days', '14 days']}
          hint="Only suggest application dates with at least this many spare days (0 to 14), in case your records differ slightly from Immigration NZ&rsquo;s."
        />
        <Select
          label="Calendar range"
          hint="How far ahead from today the planning calendar looks for application dates."
          value={settings.months}
          options={MONTH_OPTIONS}
          onChange={(months) => onChange({ months: Number(months) as Settings['months'] })}
        />
      </div>
    </details>
  );
}
