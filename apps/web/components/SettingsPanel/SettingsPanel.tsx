import { SlidersHorizontal } from 'lucide-react';
import { Disclosure } from '@/components/Disclosure/Disclosure';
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
    <Disclosure
      variant="quiet"
      icon={<SlidersHorizontal size={18} />}
      summary="Settings"
      description="Calculation preferences. Defaults suit most people."
    >
      <div className="flex flex-col gap-5">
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
    </Disclosure>
  );
}
