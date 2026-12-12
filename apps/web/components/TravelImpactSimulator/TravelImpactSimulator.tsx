import { Button } from '@/components/Button/Button';
import { formatDate } from '@/lib/format';
import type { ScenarioImpact } from '@/lib/scenario';

export type TravelImpactSimulatorProps = {
  left: string;
  returned: string;
  onChange: (patch: { left?: string; returned?: string }) => void;
  onReset: () => void;
  /** Why the dates cannot be run, or null. Hidden while both fields are empty. */
  problem: string | null;
  impact: ScenarioImpact | null;
};

const delta = (before: number, after: number) => {
  const d = after - before;
  return d === 0 ? 'no change' : `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
};

const input =
  'min-h-control w-full rounded-control border border-border-strong bg-surface-2 px-3 text-sm text-text';

/** Hypothetical trip entry and its effect. Nothing here touches the recorded travel history. */
export function TravelImpactSimulator({
  left,
  returned,
  onChange,
  onReset,
  problem,
  impact,
}: TravelImpactSimulatorProps) {
  const empty = !left && !returned;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Try a trip you are considering. It is <strong className="text-text">not saved</strong> to
        your travel history and is cleared when you reset or reload.
      </p>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Hypothetical departure date
          <input
            type="date"
            className={input}
            value={left}
            onChange={(e) => onChange({ left: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Hypothetical return date
          <input
            type="date"
            className={input}
            value={returned}
            onChange={(e) => onChange({ returned: e.target.value })}
          />
        </label>
        <Button variant="secondary" onClick={onReset} disabled={empty}>
          Clear what-if trip
        </Button>
      </div>

      <div aria-live="polite">
        {!empty && problem ? (
          <p className="rounded-control bg-warn-bg p-3 text-sm text-warn">{problem}</p>
        ) : null}
        {impact ? (
          <div className="flex flex-col gap-3 rounded-control border border-dashed border-border-strong p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Hypothetical result, not your recorded history
            </p>
            <p className="text-base font-semibold">{impact.summary}</p>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Earliest potential date</dt>
                <dd className="font-medium">
                  {impact.earliest.before ? formatDate(impact.earliest.before) : 'None found'} →{' '}
                  {impact.earliest.after ? formatDate(impact.earliest.after) : 'None found'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">
                  Five-year total on {formatDate(impact.comparedOn)}
                </dt>
                <dd className="font-medium tabular-nums">
                  {impact.total.before} → {impact.total.after} (
                  {delta(impact.total.before, impact.total.after)})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Lowest year on that date</dt>
                <dd className="font-medium tabular-nums">
                  {impact.lowest.before} → {impact.lowest.after} (
                  {delta(impact.lowest.before, impact.lowest.after)})
                </dd>
              </div>
            </dl>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Days in each period with and without the hypothetical trip
              </caption>
              <thead>
                <tr className="text-xs text-muted">
                  <th scope="col" className="py-1 font-medium">
                    Year
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    Recorded
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    With trip
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    Change
                  </th>
                </tr>
              </thead>
              <tbody>
                {impact.periods.map((p) => (
                  <tr key={p.index} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-1 font-medium">
                      Year {p.index}
                    </th>
                    <td>{p.before}</td>
                    <td>{p.after}</td>
                    <td>{delta(p.before, p.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {impact.overlapsRecorded ? (
              <p className="text-sm text-muted">
                These dates overlap a recorded trip. Overlapping days are counted once.
              </p>
            ) : null}
            {impact.abroadOnComparedDate ? (
              <p className="text-sm text-muted">
                You would be abroad on {formatDate(impact.comparedOn)}, so you could not apply that
                day.
              </p>
            ) : null}
            <p className="text-xs text-muted">
              Hypothetical result for planning only. It is not an eligibility assessment.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
