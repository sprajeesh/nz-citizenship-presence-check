import type { PrintView } from '@/lib/printView';

export type PrintSummaryProps = { view: PrintView };

/** One-page summary shown only when printing or saving as PDF. */
export function PrintSummary({ view }: PrintSummaryProps) {
  return (
    <article aria-label="Printable summary" className="hidden text-sm text-black print:block">
      <h1 className="text-xl font-semibold">Kiwi Citizen Planner: summary</h1>
      <p className="text-xs">
        Prepared {view.generated}. Planning aid only, not an official assessment.
      </p>

      <h2 className="mt-4 font-semibold">Result</h2>
      <p>{view.headline}</p>
      {view.detail ? <p>{view.detail}</p> : null}

      <h2 className="mt-4 font-semibold">Inputs</h2>
      <p>Residence visa start: {view.residenceStart}</p>
      <p>{view.settingsNote}</p>
      <table className="mt-2 w-full border-collapse text-left">
        <caption className="sr-only">Trips outside New Zealand</caption>
        <thead>
          <tr>
            <th className="border-b py-1 pr-2">#</th>
            <th className="border-b py-1 pr-2">Left</th>
            <th className="border-b py-1 pr-2">Returned</th>
            <th className="border-b py-1 pr-2">Length</th>
            <th className="border-b py-1">Type</th>
          </tr>
        </thead>
        <tbody>
          {view.trips.map((t) => (
            <tr key={t.position}>
              <td className="py-0.5 pr-2">{t.position}</td>
              <td className="pr-2">{t.left}</td>
              <td className="pr-2">{t.returned}</td>
              <td className="pr-2">{t.days}</td>
              <td>{t.planned ? 'Planned' : 'Past'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {view.bestDate ? (
        <>
          <h2 className="mt-4 font-semibold">
            Days in New Zealand if you apply on {view.bestDate.date}
          </h2>
          <table className="mt-2 w-full border-collapse text-left">
            <caption className="sr-only">Presence by period</caption>
            <thead>
              <tr>
                <th className="border-b py-1 pr-2">Period</th>
                <th className="border-b py-1 pr-2">Dates</th>
                <th className="border-b py-1 pr-2">Days (240 needed)</th>
                <th className="border-b py-1">Spare</th>
              </tr>
            </thead>
            <tbody>
              {view.bestDate.periods.map((p) => (
                <tr key={p.index}>
                  <td className="py-0.5 pr-2">{p.index}</td>
                  <td className="pr-2">{p.range}</td>
                  <td className="pr-2">{p.days}</td>
                  <td>{p.spare}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2} className="border-t py-1 pr-2 text-left">
                  Total (1,350 needed)
                </th>
                <td colSpan={2} className="border-t">
                  {view.bestDate.total}
                </td>
              </tr>
            </tfoot>
          </table>
        </>
      ) : null}
    </article>
  );
}
