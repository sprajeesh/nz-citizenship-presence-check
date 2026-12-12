'use client';

import { fromDayNumber, toDayNumber } from '@kcp/domain';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/Card/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { Heatmap } from '@/components/Heatmap/Heatmap';
import { Legend } from '@/components/Legend/Legend';
import { PrintSummary } from '@/components/PrintSummary/PrintSummary';
import { VerdictCard } from '@/components/VerdictCard/VerdictCard';
import {
  AnnualPresenceBreakdown,
  type Basis,
} from '@/components/AnnualPresenceBreakdown/AnnualPresenceBreakdown';
import { CalculationExplanation } from '@/components/CalculationExplanation/CalculationExplanation';
import { EarliestApplicationDateCard } from '@/components/EarliestApplicationDateCard/EarliestApplicationDateCard';
import { PresenceAssessmentCard } from '@/components/PresenceAssessmentCard/PresenceAssessmentCard';
import { SummaryActions } from '@/components/SummaryActions/SummaryActions';
import { TotalPresenceSummary } from '@/components/TotalPresenceSummary/TotalPresenceSummary';
import {
  buildBreakdown,
  buildDashboard,
  describeDistance,
  periodSpan,
  SEARCH_YEARS,
  STATUS_DISCLAIMER,
} from '@/lib/dashboard';
import { buildExplanation } from '@/lib/explanation';
import { formatDate } from '@/lib/format';
import { GOVT_NZ_PRESENCE_URL } from '@/lib/links';
import { PresenceCalendarContainer } from '@/containers/PresenceCalendarContainer/PresenceCalendarContainer';
import { TravelImpactContainer } from '@/containers/TravelImpactContainer/TravelImpactContainer';
import { analyze, buildVerdict } from '@/lib/analysis';
import { buildMonths } from '@/lib/calendar';
import { buildDayDetail } from '@/lib/dayDetail';
import { buildPrintView } from '@/lib/printView';
import { buildTimeline } from '@/lib/timeline';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import { WhatIfContainer } from '@/containers/WhatIfContainer/WhatIfContainer';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';

export type ResultsContainerProps = {
  planner: PlannerApi;
  /** Today as ISO `YYYY-MM-DD`. */
  today: string;
};

export function ResultsContainer({ planner, today }: ResultsContainerProps) {
  const { state, actions } = planner;
  const analysis = useMemo(() => analyze(state, today), [state, today]);
  const verdict = useMemo(() => (analysis ? buildVerdict(analysis) : null), [analysis]);
  const months = useMemo(() => (analysis ? buildMonths(analysis.cells) : []), [analysis]);
  const dash = useMemo(
    () => (analysis ? buildDashboard(state, analysis) : null),
    [state, analysis],
  );
  const explanation = useMemo(
    () => (analysis && dash ? buildExplanation(state, analysis, dash) : null),
    [state, analysis, dash],
  );
  const [basisChoice, setBasisChoice] = useState<Basis>('earliest');

  const [selected, setSelected] = useState<string | null>(null);
  const [focusDate, setFocusDate] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const resetDialog = useModalDialog(confirmingReset, () => setConfirmingReset(false));
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  if (!analysis || !verdict || !dash || !explanation) {
    return (
      <Card
        title="Results"
        description="Your presence position and earliest application date appear here."
        className="print:hidden"
      >
        <EmptyState onLoadExample={actions.loadExample} />
        <p className="mt-4 rounded-control bg-surface-2 p-3 text-sm" aria-live="polite">
          <strong>Still needed:</strong> your residence visa start date. Trips are optional, but add
          every trip outside New Zealand for an accurate result.
        </p>
      </Card>
    );
  }

  const first = analysis.cells[0]?.date ?? today;
  const last = analysis.cells[analysis.cells.length - 1]?.date ?? today;
  const inRange = (d: string | null): d is string => d !== null && d >= first && d <= last;

  // Keep the chosen dates only while they remain in the visible range.
  const shownDate = inRange(selected) ? selected : (analysis.best?.date ?? null);
  const tabbable = inRange(focusDate) ? focusDate : (shownDate ?? first);
  const shownResult = analysis.results.find((r) => r.date === shownDate);

  function move(delta: number) {
    const next = fromDayNumber(toDayNumber(tabbable) + delta);
    if (next >= first && next <= last) {
      setFocusDate(next);
      setSelected(next);
      setBasisChoice('selected');
    }
  }

  function select(date: string) {
    setSelected(date);
    setFocusDate(date);
    setBasisChoice('selected');
  }

  const available: Basis[] = [
    ...(dash.atEarliest ? (['earliest'] as const) : []),
    'today',
    ...(shownResult ? (['selected'] as const) : []),
  ];
  const basis: Basis = available.includes(basisChoice) ? basisChoice : 'today';
  const shownDay = shownResult ? buildDayDetail(shownResult, state.trips) : null;
  const basisResult =
    basis === 'selected' && shownResult
      ? shownResult
      : basis === 'earliest' && dash.dates.earliest
        ? dash.dates.earliest
        : analysis.results[0]!;
  const shown =
    basis === 'selected' && shownResult
      ? buildBreakdown(shownResult, analysis.input, state.trips)
      : basis === 'earliest' && dash.atEarliest
        ? dash.atEarliest
        : dash.today;
  const blamedTrips = buildDayDetail(basisResult, state.trips).blamedTrips;

  async function copy() {
    try {
      await navigator.clipboard.writeText(verdict!.summary);
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function jumpToTrip(id: string) {
    const row = document.querySelector<HTMLElement>(`[data-trip-id="${CSS.escape(id)}"]`);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    row?.querySelector<HTMLElement>('input')?.focus({ preventScroll: true });
  }

  return (
    <>
      <PrintSummary
        view={buildPrintView(state, analysis, verdict, today, dash)}
        explanation={explanation}
      />
      <div className="flex flex-col gap-6 print:hidden">
        <ConfirmDialog
          dialog={resetDialog}
          title="Reset and clear all data?"
          description="This removes your residence date, every trip and any saved copy on this device. It cannot be undone."
          confirmLabel="Clear all data"
          onCancel={() => setConfirmingReset(false)}
          onConfirm={() => {
            setConfirmingReset(false);
            actions.reset();
          }}
        />
        <PresenceAssessmentCard
          status={dash.status}
          earliestDate={dash.dates.earliest ? formatDate(dash.dates.earliest.date, 'long') : null}
          earliestDistance={
            dash.dates.earliest ? describeDistance(today, dash.dates.earliest.date) : undefined
          }
          noDateReason={`No qualifying date was found in the next ${SEARCH_YEARS} years with the trips entered.`}
          stats={{
            presentDays: dash.today.total.present,
            absentDays: dash.today.absentTotal,
            trips: dash.tripCount,
            planned: dash.plannedCount,
            period: periodSpan(dash.today),
            asOf: 'today',
          }}
          disclaimer={STATUS_DISCLAIMER}
          actions={
            <SummaryActions
              onPrint={() => window.print()}
              onCopy={copy}
              onReset={() => setConfirmingReset(true)}
              copied={copied}
            />
          }
        />
        <EarliestApplicationDateCard
          dates={dash.dates}
          atEarliest={dash.atEarliest}
          today={today}
          searchYears={SEARCH_YEARS}
          strictCounting={state.settings.strictCounting}
        />
        <Card
          title="Five-year presence breakdown"
          description="Each of the five 12-month periods needs at least 240 days."
        >
          <AnnualPresenceBreakdown
            breakdown={shown}
            basis={basis}
            available={available}
            blamedTrips={blamedTrips}
            onJumpToTrip={jumpToTrip}
            timeline={buildTimeline(analysis.input, shown.date)}
            onBasisChange={setBasisChoice}
          />
        </Card>
        <Card title="Total five-year presence" description="1,350 days across the five periods.">
          <TotalPresenceSummary total={shown.total} allPeriodsPass={shown.allPeriodsPass} />
        </Card>
        <VerdictCard tone={verdict.tone} headline={verdict.headline} detail={verdict.detail} />
        <Card
          title="Presence calendar"
          description="Where you were, day by day, using the same counting as the results."
        >
          <PresenceCalendarContainer
            input={analysis.input}
            today={today}
            applicationDate={dash.dates.earliest?.date ?? null}
          />
        </Card>
        <TravelImpactContainer input={analysis.input} today={today} />
        <WhatIfContainer planner={planner} />
        <Card
          title="Application date explorer"
          description="Pick any date. The five-year breakdown above then shows how that date adds up."
        >
          <div className="flex flex-col gap-3">
            <Legend />
            <Heatmap
              months={months}
              selectedDate={shownDate}
              focusDate={tabbable}
              onSelect={select}
              onMove={move}
            />
            {shownDay ? (
              <p aria-live="polite" className="text-sm">
                <strong>{shownDay.title}:</strong> {shownDay.statusText}{' '}
                <span className="text-muted">
                  {basis === 'selected'
                    ? 'Shown in the five-year breakdown above.'
                    : 'Choose "Selected date" in the five-year breakdown above to see how it adds up.'}
                </span>
              </p>
            ) : null}
          </div>
        </Card>
        <CalculationExplanation explanation={explanation} officialUrl={GOVT_NZ_PRESENCE_URL} />
      </div>
    </>
  );
}
