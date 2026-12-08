import { Button } from '@/components/Button/Button';
import { PeriodBar } from '@/components/PeriodBar/PeriodBar';
import { plural } from '@/lib/format';
import type { DayDetailView } from '@/lib/dayDetail';

export type DayDetailProps = {
  view: DayDetailView;
  onJumpToTrip: (tripId: string) => void;
};

const note = (spare: number) => (spare >= 0 ? `${spare} spare` : `${plural(-spare, 'day')} short`);

export function DayDetail({ view, onJumpToTrip }: DayDetailProps) {
  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      <div>
        <h3 className="text-base font-semibold">{view.title}</h3>
        <p className="text-sm text-muted">{view.statusText}</p>
      </div>
      <div className="flex flex-col gap-3">
        {view.periods.map((p) => (
          <PeriodBar
            key={p.index}
            label={`Period ${p.index}`}
            caption={p.range}
            value={p.daysPresent}
            required={240}
            fill={p.fill}
            threshold={p.threshold}
            pass={p.pass}
            note={note(p.spare)}
          />
        ))}
        <PeriodBar
          label="Total across five periods"
          value={view.total.value}
          required={view.total.required}
          fill={view.total.fill}
          threshold={view.total.threshold}
          pass={view.total.pass}
          note={note(view.total.value - view.total.required)}
        />
      </div>
      {view.why ? (
        <div className="rounded-lg bg-bad-bg p-3 text-sm text-bad">
          <p>{view.why}</p>
          {view.blamedTrips.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {view.blamedTrips.map((t) => (
                <li key={t.id}>
                  <Button variant="secondary" onClick={() => onJumpToTrip(t.id)}>
                    Go to {t.label}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
