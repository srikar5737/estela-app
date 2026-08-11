import type { AppNotification, BloodTestResult } from '@/types';

import { DEMO_NOTIFICATIONS } from './notifications';
import {
  ABOVE_RANGE_HEAD,
  AWAITING_REVIEW_HEAD,
  BELOW_RANGE_HEAD,
  DEMO_RESULTS,
  IN_FLIGHT_SAMPLE,
  NO_RANGE_HEAD,
} from './results';

/**
 * The states the app can be put into for a demo or a user test.
 *
 * The prototype ships every one of these as a real, designed screen — the
 * selector that switches between them is development-only and never appears in
 * the patient-facing build.
 */
export type DemoScenarioId =
  | 'default'
  | 'awaiting_review'
  | 'processing_only'
  | 'below_range'
  | 'above_range'
  | 'no_reference_range'
  | 'empty'
  | 'loading'
  | 'error';

export type DemoLoadState = 'ready' | 'loading' | 'error';

export interface DemoScenario {
  id: DemoScenarioId;
  label: string;
  description: string;
  loadState: DemoLoadState;
  results: BloodTestResult[];
  notifications: AppNotification[];
}

/** Everything except the sample currently in the analyser. */
const COMPLETED = DEMO_RESULTS.filter((result) => result.reviewStatus !== 'processing');

function scenario(
  id: DemoScenarioId,
  label: string,
  description: string,
  results: BloodTestResult[],
  options: { loadState?: DemoLoadState; notifications?: AppNotification[] } = {},
): DemoScenario {
  return {
    id,
    label,
    description,
    results,
    loadState: options.loadState ?? 'ready',
    notifications: options.notifications ?? DEMO_NOTIFICATIONS,
  };
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  scenario(
    'default',
    'Reviewed · within range',
    'Released result with a clinician note, plus a sample in the analyser.',
    DEMO_RESULTS,
  ),
  scenario(
    'awaiting_review',
    'Awaiting clinician review',
    'Analysis complete, not yet signed off.',
    [AWAITING_REVIEW_HEAD, ...COMPLETED],
  ),
  scenario(
    'processing_only',
    'Processing',
    'A first sample still in the analyser, with no results yet.',
    [IN_FLIGHT_SAMPLE],
    { notifications: DEMO_NOTIFICATIONS.slice(0, 1) },
  ),
  scenario('below_range', 'Below reference range', 'Released result under the supplied bounds.', [
    BELOW_RANGE_HEAD,
    ...COMPLETED,
  ]),
  scenario('above_range', 'Above reference range', 'Released result over the supplied bounds.', [
    ABOVE_RANGE_HEAD,
    ...COMPLETED,
  ]),
  scenario(
    'no_reference_range',
    'No reference range',
    'Panel arrived without bounds, so status is indeterminate.',
    [NO_RANGE_HEAD, ...COMPLETED],
  ),
  scenario('empty', 'Empty history', 'A new account with nothing on record.', [], {
    notifications: [],
  }),
  scenario('loading', 'Loading', 'Skeleton state while results are being fetched.', DEMO_RESULTS, {
    loadState: 'loading',
  }),
  scenario('error', 'Network error', 'Retryable failure state.', [], { loadState: 'error' }),
];

export const DEFAULT_SCENARIO_ID: DemoScenarioId = 'default';

export function getScenario(id: DemoScenarioId): DemoScenario {
  return DEMO_SCENARIOS.find((item) => item.id === id) ?? DEMO_SCENARIOS[0]!;
}

