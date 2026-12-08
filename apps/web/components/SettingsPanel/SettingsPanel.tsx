import { Settings as SettingsIcon } from 'lucide-react';
import { useId } from 'react';
import { Toggle } from '@/components/Toggle/Toggle';
import type { Settings } from '@/lib/state';

export type SettingsPanelProps = {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
};

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const bufferId = useId();
  const monthsId = useId();
  return (
    <details className="rounded-xl border border-border bg-surface-2 p-3">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
        <SettingsIcon size={16} aria-hidden="true" />
        Settings
      </summary>
      <div className="mt-3 flex flex-col gap-4">
        <Toggle
          label="Strict counting"
          hint="Count the departure day as absent. Immigration NZ does not fully publish how edge days are treated."
          checked={settings.strictCounting}
          onChange={(strictCounting) => onChange({ strictCounting })}
        />
        <div className="flex flex-col gap-1">
          <label htmlFor={bufferId} className="text-sm font-medium">
            Safety buffer: {settings.buffer} {settings.buffer === 1 ? 'day' : 'days'}
          </label>
          <input
            id={bufferId}
            type="range"
            min={0}
            max={14}
            step={1}
            value={settings.buffer}
            onChange={(e) => onChange({ buffer: Number(e.target.value) })}
            className="accent-[var(--accent)]"
          />
          <p className="text-xs text-muted">
            Only suggest dates with at least this many spare days.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={monthsId} className="text-sm font-medium">
            Calendar range
          </label>
          <select
            id={monthsId}
            value={settings.months}
            onChange={(e) => onChange({ months: Number(e.target.value) as Settings['months'] })}
            className="min-h-10 rounded-lg border border-border bg-surface px-3 text-sm"
          >
            <option value={12}>12 months</option>
            <option value={24}>24 months</option>
            <option value={36}>36 months</option>
          </select>
        </div>
      </div>
    </details>
  );
}
