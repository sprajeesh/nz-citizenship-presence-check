import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useId } from 'react';
import {
  CONTROL_CLASS,
  FormField,
  controlBorder,
  describedBy,
} from '@/components/FormField/FormField';
import { Toggle } from '@/components/Toggle/Toggle';
import { cn } from '@/lib/cn';
import type { Settings } from '@/lib/state';

export type SettingsPanelProps = {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
};

/** Collapsed by default and visually quieter than the main inputs. */
export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const bufferId = useId();
  const monthsId = useId();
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
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={bufferId} className="text-sm font-medium">
              Application safety margin
            </label>
            <span aria-hidden="true" className="text-sm font-semibold">
              {settings.buffer} {settings.buffer === 1 ? 'day' : 'days'}
            </span>
          </div>
          <input
            id={bufferId}
            type="range"
            min={0}
            max={14}
            step={1}
            value={settings.buffer}
            onChange={(e) => onChange({ buffer: Number(e.target.value) })}
            aria-describedby={`${bufferId}-hint`}
            aria-valuetext={`${settings.buffer} ${settings.buffer === 1 ? 'day' : 'days'}`}
            className="h-control w-full cursor-pointer accent-[var(--accent)]"
          />
          <div className="flex justify-between text-xs text-muted" aria-hidden="true">
            <span>0 days</span>
            <span>14 days</span>
          </div>
          <p id={`${bufferId}-hint`} className="text-sm text-muted">
            Only suggest application dates with at least this many spare days (0 to 14), in case
            your records differ slightly from Immigration NZ&rsquo;s.
          </p>
        </div>
        <FormField
          id={monthsId}
          label="Calendar range"
          hint="How far ahead from today the planning calendar looks for application dates."
        >
          <select
            id={monthsId}
            value={settings.months}
            onChange={(e) => onChange({ months: Number(e.target.value) as Settings['months'] })}
            aria-describedby={describedBy(monthsId, { hint: true })}
            className={cn(CONTROL_CLASS, controlBorder(false), 'cursor-pointer')}
          >
            <option value={12}>12 months</option>
            <option value={24}>24 months</option>
            <option value={36}>36 months</option>
          </select>
        </FormField>
      </div>
    </details>
  );
}
