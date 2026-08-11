import { useMemo } from 'react';

import type { BloodTestResult, TrendPoint } from '@/types';

import { useDemoData } from './DemoDataProvider';

const TREND_POINTS = 6;

export interface ResultsView {
  loadState: 'ready' | 'loading' | 'error';
  /** Every record, newest first, including any sample still in the analyser. */
  all: BloodTestResult[];
  /**
   * Newest record that actually has a measurement. A sample still being
   * analysed is never promoted to "latest result".
   */
  latest?: BloodTestResult;
  /** The sample currently in the analyser, if there is one. */
  inFlight?: BloodTestResult;
  /** Records with a measurement, newest first. */
  history: BloodTestResult[];
  /** Oldest to newest, for the chart's left-to-right timeline. */
  trend: TrendPoint[];
}

export function useResults(): ResultsView {
  const { results, loadState } = useDemoData();

  return useMemo(() => {
    const history = results.filter((result) => typeof result.value === 'number');
    const inFlight = results.find((result) => result.reviewStatus === 'processing');

    // TODO(multi-biomarker): once a second test type's records join the demo
    // data, filter `history` to a single `testType` before building `trend` —
    // otherwise the chart would plot incompatible units/scales on one axis.
    const trend: TrendPoint[] = history
      .slice(0, TREND_POINTS)
      .reverse()
      .map((result) => ({
        id: result.id,
        // Guarded by the filter above.
        value: result.value as number,
        collectedAt: result.collectedAt,
        rangeStatus: result.rangeStatus,
      }));

    return {
      loadState,
      all: results,
      latest: history[0],
      inFlight,
      history,
      trend,
    };
  }, [results, loadState]);
}

/** Looks a record up by id, including samples that have no measurement yet. */
export function useResult(id: string | undefined): BloodTestResult | undefined {
  const { results } = useDemoData();
  return useMemo(
    () => (id ? results.find((result) => result.id === id) : undefined),
    [results, id],
  );
}
