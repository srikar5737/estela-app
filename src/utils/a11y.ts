import { RANGE_STATUS, REVIEW_STATUS } from '@/constants/copy';
import type { BloodTestResult } from '@/types';

import { formatDate } from './date';

const SPOKEN_UNITS: Record<string, string> = {
  '%': 'percent',
};

/** "42.1 percent" — symbols read poorly, so they get expanded for screen readers. */
export function spokenMeasurement(value: number | undefined, unit: string): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'no measurement yet';
  return `${value.toFixed(1)} ${SPOKEN_UNITS[unit] ?? unit}`;
}

/**
 * One sentence carrying everything a sighted user gets from the card: the
 * measurement, where it sits against the range, and whether it has been
 * reviewed. Range and review status are always both spoken, because they are
 * separate facts.
 */
export function resultAccessibilityLabel(result: BloodTestResult, prefix?: string): string {
  const parts = [
    prefix,
    result.displayName,
    spokenMeasurement(result.value, result.unit),
    RANGE_STATUS[result.rangeStatus].label,
    REVIEW_STATUS[result.reviewStatus].label,
    `collected ${formatDate(result.collectedAt)}`,
  ].filter((part): part is string => Boolean(part));

  return `${parts.join(', ')}.`;
}
