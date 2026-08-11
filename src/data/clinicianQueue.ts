import { getTestType } from '@/constants/testTypes';
import type { ReviewQueueItem, TestTypeId } from '@/types';
import { deriveRangeStatus } from '@/utils/range';

import { hoursAgo } from './demoTime';

type QueueSeed = Omit<
  ReviewQueueItem,
  'displayName' | 'unit' | 'referenceLabel' | 'rangeStatus' | 'waitingHours'
> & {
  /** Defaults to hematocrit — the only test type this prototype seeds today. */
  testType?: TestTypeId;
};

function queueItem(seed: QueueSeed): ReviewQueueItem {
  const { testType = 'hematocrit', ...rest } = seed;
  const def = getTestType(testType);
  return {
    displayName: def.displayName,
    unit: def.unit,
    referenceLabel: `${def.defaultRange.min.toFixed(1)} – ${def.defaultRange.max.toFixed(1)} ${def.unit}`,
    rangeStatus: deriveRangeStatus(seed.value, def.defaultRange.min, def.defaultRange.max),
    // Derived rather than hand-written, so "Waiting 6h" can never contradict
    // the collection timestamp shown next to it.
    waitingHours: Math.max(
      1,
      Math.round((Date.now() - new Date(seed.collectedAt).getTime()) / 3_600_000),
    ),
    ...rest,
  };
}

/**
 * The reviewer-side demo queue. Sample references are pseudonymous and
 * fabricated — the clinician view deliberately shows no patient names.
 */
export const DEMO_REVIEW_QUEUE: ReviewQueueItem[] = [
  queueItem({ id: 'rq-01', patientRef: 'Sample 4821-B', value: 34.2, collectedAt: hoursAgo(3) }),
  queueItem({ id: 'rq-02', patientRef: 'Sample 5107-A', value: 42.1, collectedAt: hoursAgo(6) }),
  queueItem({ id: 'rq-03', patientRef: 'Sample 5233-C', value: 48.4, collectedAt: hoursAgo(19) }),
];
