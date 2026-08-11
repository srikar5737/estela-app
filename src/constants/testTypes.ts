import type { IconName, TestTypeId } from '@/types';

import { MEDICAL } from './copy';

/**
 * Everything the app needs to know about a test type, beyond what's already
 * carried on each individual `BloodTestResult` record (value, timestamps,
 * review state). This is the one file to touch — plus a seed in
 * `src/data/results.ts` — to add a biomarker.
 */
export interface TestTypeDefinition {
  id: TestTypeId;
  /** Full clinical name, e.g. "Hematocrit". */
  displayName: string;
  /** Abbreviation used in dense list rows, e.g. "HCT". */
  shortName: string;
  unit: string;
  /**
   * The bounds this laboratory normally sends with the panel. This is a
   * fallback for seed data to reference, not something applied automatically —
   * `makeResult()` still models panels that arrive without a range by omitting
   * one explicitly, and must keep doing so.
   */
  defaultRange: { min: number; max: number };
  icon: IconName;
  laboratory: string;
  educational: {
    sectionTitle: string;
    summary: string;
    detail: string;
  };
  /** Feeds TrendChart's accessibility label and HISTORY.trendTitle(). */
  trendLabel: string;
}

export const TEST_TYPES: Record<TestTypeId, TestTypeDefinition> = {
  hematocrit: {
    id: 'hematocrit',
    displayName: 'Hematocrit',
    shortName: 'HCT',
    unit: '%',
    defaultRange: { min: 36, max: 46 },
    icon: 'droplet',
    laboratory: 'Meridian Clinical Laboratory',
    educational: {
      sectionTitle: MEDICAL.testTypes.hematocrit.sectionTitle,
      summary: MEDICAL.testTypes.hematocrit.summary,
      detail: MEDICAL.testTypes.hematocrit.detail,
    },
    trendLabel: MEDICAL.testTypes.hematocrit.trendLabel,
  },
};

export function getTestType(id: TestTypeId): TestTypeDefinition {
  return TEST_TYPES[id];
}
