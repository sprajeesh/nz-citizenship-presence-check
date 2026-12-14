import { Disclosure } from '@/components/Disclosure/Disclosure';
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
    <Disclosure summary="How is this calculated?" large>
      <div className="flex flex-col gap-4 text-sm leading-6">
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
          <Disclosure
            variant="nested"
            summary={`Trips used (${explanation.trips.filter((t) => t.included).length} of ${explanation.trips.length})`}
          >
            <ul className="flex flex-col gap-1">
              {explanation.trips.map((t) => (
                <li key={t.position}>
                  Trip {t.position}: {t.text}
                  {t.planned ? ' (planned)' : ''}
                  {t.included ? '' : ' - left out until its dates are fixed'}
                </li>
              ))}
            </ul>
          </Disclosure>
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
    </Disclosure>
  );
}
