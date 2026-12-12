'use client';

import { fromDayNumber, toDayNumber } from '@kcp/domain';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/Card/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { DayDetail } from '@/components/DayDetail/DayDetail';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { Heatmap } from '@/components/Heatmap/Heatmap';
import { Legend } from '@/components/Legend/Legend';
import { PrintSummary } from '@/components/PrintSummary/PrintSummary';
import { ResultsHeader } from '@/components/ResultsHeader/ResultsHeader';
import { TimelineStrip } from '@/components/TimelineStrip/TimelineStrip';
import { VerdictCard } from '@/components/VerdictCard/VerdictCard';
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

  const [selected, setSelected] = useState<string | null>(null);
  const [focusDate, setFocusDate] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const resetDialog = useModalDialog(confirmingReset, () => setConfirmingReset(false));
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  if (!analysis || !verdict) {
    return (
      <Card
        title="Results"
        description="Your verdict and best application date appear here."
        className="print:hidden"
      >
        <EmptyState onLoadExample={actions.loadExample} />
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
    }
  }

  function select(date: string) {
    setSelected(date);
    setFocusDate(date);
  }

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
    row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    row?.querySelector<HTMLElement>('input')?.focus({ preventScroll: true });
  }

  return (
    <>
      <PrintSummary view={buildPrintView(state, analysis, verdict, today)} />
      <div className="flex flex-col gap-6 print:hidden">
        <ResultsHeader onPrint={() => window.print()} onReset={() => setConfirmingReset(true)} />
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
        <VerdictCard
          tone={verdict.tone}
          headline={verdict.headline}
          detail={verdict.detail}
          copied={copied}
          onCopy={copy}
        />
        <WhatIfContainer planner={planner} />
        <Card title="Calendar">
          <div className="flex flex-col gap-3">
            <Legend />
            <Heatmap
              months={months}
              selectedDate={shownDate}
              focusDate={tabbable}
              onSelect={select}
              onMove={move}
            />
          </div>
        </Card>
        {shownResult ? (
          <Card title="Day detail">
            <div className="flex flex-col gap-4">
              <DayDetail
                view={buildDayDetail(shownResult, state.trips)}
                onJumpToTrip={jumpToTrip}
              />
              <TimelineStrip timeline={buildTimeline(analysis.input, shownResult.date)} />
            </div>
          </Card>
        ) : null}
      </div>
    </>
  );
}
