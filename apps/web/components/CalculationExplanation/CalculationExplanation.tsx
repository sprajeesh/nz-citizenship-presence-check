import { BRAND_NAME } from '@/lib/brand';
import { TextLink } from '@/components/TextLink/TextLink';
import type { Explanation } from '@/lib/explanation';

export type CalculationExplanationProps = {
  explanation: Explanation;
  officialUrl: string;
};

/** Plain-English account of the result, open on demand. */
export function CalculationExplanation({ explanation, officialUrl }: CalculationExplanationProps) {
  return (
    <details className="group rounded-card border border-border bg-surface p-5 sm:p-6">
      <summary className="flex min-h-control cursor-pointer items-center text-title">
        How is this calculated?
      </summary>
      <div className="mt-3 flex flex-col gap-4 text-sm leading-6">
        <ol className="flex flex-col gap-3">
          {explanation.steps.map((s, i) => (
            <li key={s.id}>
              <h3 className="font-semibold">
                {i + 1}. {s.title}
              </h3>
              <p className="text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
        {explanation.trips.length ? (
          <details className="rounded-control bg-surface-2 p-3">
            <summary className="min-h-control cursor-pointer py-2 font-medium">
              Trips used ({explanation.trips.filter((t) => t.included).length} of{' '}
              {explanation.trips.length})
            </summary>
            <ul className="mt-2 flex flex-col gap-1">
              {explanation.trips.map((t) => (
                <li key={t.position}>
                  Trip {t.position}: {t.text}
                  {t.planned ? ' (planned)' : ''}
                  {t.included ? '' : ' - left out until its dates are fixed'}
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <p className="text-muted">
            No trips are recorded, so every day since your residence start counts as in New Zealand.
          </p>
        )}
        <p className="text-muted">
          {BRAND_NAME} is an independent planning aid. It is not affiliated with the New Zealand
          Government and does not give legal advice. Check the rules that apply to you with the
          official source.
        </p>
        <TextLink href={officialUrl} external className="min-h-control">
          Official New Zealand citizenship guidance (govt.nz)
        </TextLink>
      </div>
    </details>
  );
}
