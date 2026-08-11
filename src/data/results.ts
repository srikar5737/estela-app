import { getTestType, TEST_TYPES } from '@/constants/testTypes';
import type { BloodTestResult, ResultReviewStatus, Reviewer, TestTypeId } from '@/types';
import { deriveRangeStatus } from '@/utils/range';

import { daysAgo, minutesAgo } from './demoTime';

/**
 * Fabricated demonstration records. Nothing here describes a real person or a
 * real sample.
 *
 * Range status is always computed by `deriveRangeStatus` rather than typed by
 * hand, so the mock data cannot drift out of step with the logic the UI uses.
 */

/** Per-sample device/bay — not a property of the test type, so it stays local. */
const ANALYSER = 'ES-1 · Bay 2';

const REVIEWERS = {
  voss: { name: 'Dr E. Voss', role: 'Consultant haematologist' },
  hale: { name: 'Dr M. Hale', role: 'Clinical registrar' },
} satisfies Record<string, Reviewer>;

/** The bounds this laboratory sent with the hematocrit panel. */
const PANEL_RANGE = TEST_TYPES.hematocrit.defaultRange;

interface ResultSeed {
  id: string;
  value?: number;
  collectedAt: string;
  completedAt?: string;
  reviewStatus: ResultReviewStatus;
  reviewedAt?: string;
  reviewedBy?: Reviewer;
  clinicianNote?: string;
  /** Omit to model a panel that arrived without bounds. */
  range?: { min: number; max: number };
  /** Defaults to hematocrit — the only test type this prototype seeds today. */
  testType?: TestTypeId;
}

function makeResult(seed: ResultSeed): BloodTestResult {
  const { range, testType = 'hematocrit', ...rest } = seed;
  const def = getTestType(testType);
  const referenceMin = range?.min;
  const referenceMax = range?.max;

  return {
    testType,
    displayName: def.displayName,
    shortName: def.shortName,
    unit: def.unit,
    referenceMin,
    referenceMax,
    referenceLabel:
      referenceMin !== undefined && referenceMax !== undefined
        ? `${referenceMin.toFixed(1)} – ${referenceMax.toFixed(1)} ${def.unit}`
        : 'Not supplied with this panel',
    referenceSource:
      referenceMin !== undefined && referenceMax !== undefined
        ? `Supplied by ${def.laboratory} with this panel`
        : `No reference range was supplied by ${def.laboratory} for this panel`,
    rangeStatus: deriveRangeStatus(seed.value, referenceMin, referenceMax),
    deviceId: ANALYSER,
    isDemoData: true,
    ...rest,
  };
}

/** A sample currently in the analyser. Has no value yet, and says so. */
export const IN_FLIGHT_SAMPLE: BloodTestResult = makeResult({
  id: 'smp-in-flight',
  collectedAt: minutesAgo(26),
  reviewStatus: 'processing',
  range: PANEL_RANGE,
});

/**
 * The record the dashboard leads with in the default scenario: analysed,
 * reviewed, released, and carrying a clinician note.
 */
export const LATEST_RELEASED: BloodTestResult = makeResult({
  id: 'hct-0008',
  value: 42.1,
  collectedAt: daysAgo(3, 8, 12),
  completedAt: daysAgo(3, 8, 31),
  reviewStatus: 'released',
  reviewedAt: daysAgo(3, 14, 5),
  reviewedBy: REVIEWERS.voss,
  clinicianNote:
    'This sits comfortably inside the range supplied with the panel and is consistent with your previous tests. Nothing further is needed from you — we will compare again at your next visit.',
  range: PANEL_RANGE,
});

/** Reviewed but not yet released — the two statuses are distinct in the UI. */
const REVIEWED_NOT_RELEASED: BloodTestResult = makeResult({
  id: 'hct-0007',
  value: 40.6,
  collectedAt: daysAgo(17, 8, 5),
  completedAt: daysAgo(17, 8, 24),
  reviewStatus: 'reviewed',
  reviewedAt: daysAgo(16, 11, 40),
  reviewedBy: REVIEWERS.hale,
  range: PANEL_RANGE,
});

const OLDER_RESULTS: BloodTestResult[] = [
  makeResult({
    id: 'hct-0006',
    value: 39.4,
    collectedAt: daysAgo(52, 9, 3),
    completedAt: daysAgo(52, 9, 22),
    reviewStatus: 'released',
    reviewedAt: daysAgo(52, 15, 10),
    reviewedBy: REVIEWERS.voss,
    range: PANEL_RANGE,
  }),
  makeResult({
    id: 'hct-0005',
    value: 34.8,
    collectedAt: daysAgo(88, 8, 47),
    completedAt: daysAgo(88, 9, 6),
    reviewStatus: 'released',
    reviewedAt: daysAgo(88, 13, 25),
    reviewedBy: REVIEWERS.hale,
    clinicianNote:
      'Slightly below the range supplied with this panel. That can happen for a number of reasons, so I would like to repeat the test at your next appointment before reading anything into it.',
    range: PANEL_RANGE,
  }),
  makeResult({
    id: 'hct-0004',
    value: 47.9,
    collectedAt: daysAgo(116, 10, 22),
    completedAt: daysAgo(116, 10, 41),
    reviewStatus: 'released',
    reviewedAt: daysAgo(115, 9, 15),
    reviewedBy: REVIEWERS.voss,
    clinicianNote:
      'A little above the range for this panel. Worth repeating alongside your other bloods — please raise it when we next meet.',
    range: PANEL_RANGE,
  }),
  makeResult({
    id: 'hct-0003',
    value: 41.2,
    collectedAt: daysAgo(151, 8, 35),
    completedAt: daysAgo(151, 8, 52),
    reviewStatus: 'released',
    reviewedAt: daysAgo(151, 16, 2),
    reviewedBy: REVIEWERS.voss,
    range: PANEL_RANGE,
  }),
  // Arrived without bounds, so it stays `indeterminate` rather than being
  // measured against a range borrowed from another panel.
  makeResult({
    id: 'hct-0002',
    value: 37.2,
    collectedAt: daysAgo(185, 9, 15),
    completedAt: daysAgo(185, 9, 38),
    reviewStatus: 'released',
    reviewedAt: daysAgo(184, 10, 5),
    reviewedBy: REVIEWERS.hale,
  }),
];

/** Newest first. Every list in the app relies on this ordering. */
export const DEMO_RESULTS: BloodTestResult[] = [
  IN_FLIGHT_SAMPLE,
  LATEST_RELEASED,
  REVIEWED_NOT_RELEASED,
  ...OLDER_RESULTS,
];

/* --------------------------------------------------- scenario head overrides */

/** Analysed, but no clinician has signed it off yet. */
export const AWAITING_REVIEW_HEAD: BloodTestResult = makeResult({
  id: 'hct-0009-awaiting',
  value: 41.5,
  collectedAt: daysAgo(1, 8, 20),
  completedAt: daysAgo(1, 8, 44),
  reviewStatus: 'awaiting_review',
  range: PANEL_RANGE,
});

export const BELOW_RANGE_HEAD: BloodTestResult = makeResult({
  id: 'hct-0009-below',
  value: 33.9,
  collectedAt: daysAgo(1, 8, 20),
  completedAt: daysAgo(1, 8, 41),
  reviewStatus: 'released',
  reviewedAt: hoursAfter(daysAgo(1, 8, 41), 5),
  reviewedBy: REVIEWERS.hale,
  clinicianNote:
    'This is below the range supplied with the panel. There are several possible explanations, and a single test is not enough to tell them apart — please book a follow-up so we can repeat it.',
  range: PANEL_RANGE,
});

export const ABOVE_RANGE_HEAD: BloodTestResult = makeResult({
  id: 'hct-0009-above',
  value: 48.6,
  collectedAt: daysAgo(1, 8, 20),
  completedAt: daysAgo(1, 8, 39),
  reviewStatus: 'released',
  reviewedAt: hoursAfter(daysAgo(1, 8, 39), 4),
  reviewedBy: REVIEWERS.voss,
  clinicianNote:
    'Above the range supplied with this panel. I would like to repeat it before drawing any conclusions — the front desk can book that for you.',
  range: PANEL_RANGE,
});

/** Panel delivered with no bounds at all. */
export const NO_RANGE_HEAD: BloodTestResult = makeResult({
  id: 'hct-0009-norange',
  value: 41,
  collectedAt: daysAgo(1, 8, 20),
  completedAt: daysAgo(1, 8, 45),
  reviewStatus: 'released',
  reviewedAt: hoursAfter(daysAgo(1, 8, 45), 6),
  reviewedBy: REVIEWERS.voss,
});

function hoursAfter(iso: string, hours: number): string {
  return new Date(new Date(iso).getTime() + hours * 3_600_000).toISOString();
}

export const DEMO_LABORATORY = TEST_TYPES.hematocrit.laboratory;
