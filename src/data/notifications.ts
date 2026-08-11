import type { AppNotification } from '@/types';

import { daysAgo, minutesAgo } from './demoTime';
import { DEMO_PATIENT } from './patient';
import { IN_FLIGHT_SAMPLE, LATEST_RELEASED } from './results';

/** "Hey {name}, " prefix used on all patient-facing notification bodies. */
const hey = `Hey ${DEMO_PATIENT.firstName}, `;

/** Fabricated notifications, newest first. */
export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'ntf-005',
    kind: 'reminder',
    title: 'Analysis in progress',
    body: `${hey}your sample has been received and is being analysed.`,
    at: minutesAgo(24),
    read: false,
    resultId: IN_FLIGHT_SAMPLE.id,
  },
  {
    id: 'ntf-004',
    kind: 'note_added',
    title: 'A clinician note was added',
    body: `${hey}${LATEST_RELEASED.reviewedBy?.name ?? 'your clinician'} added a note to your hematocrit result.`,
    at: daysAgo(3, 14, 7),
    read: false,
    resultId: LATEST_RELEASED.id,
  },
  {
    id: 'ntf-003',
    kind: 'result_reviewed',
    title: 'Your result was reviewed',
    body: `${hey}your hematocrit result has been reviewed and released to you.`,
    at: daysAgo(3, 14, 5),
    read: false,
    resultId: LATEST_RELEASED.id,
  },
  {
    id: 'ntf-002',
    kind: 'result_ready',
    title: 'Your result is ready',
    body: `${hey}analysis of your hematocrit sample is complete.`,
    at: daysAgo(3, 8, 31),
    read: true,
    resultId: LATEST_RELEASED.id,
  },
  {
    id: 'ntf-001',
    kind: 'result_reviewed',
    title: 'Your result was reviewed',
    body: `${hey}a clinician has reviewed your hematocrit result from last month.`,
    at: daysAgo(16, 11, 42),
    read: true,
    resultId: 'hct-0007',
  },
];
