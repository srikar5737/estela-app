import type { BloodTestResult, ResultRangeStatus } from '@/types';

/**
 * Range logic lives here on its own, with tests, because getting it wrong is the
 * most consequential bug this app could ship. Two rules hold throughout:
 *
 *  1. A missing value or a missing reference range yields `indeterminate`.
 *     In-range is never the fallback.
 *  2. Bounds are only ever read from the record. Nothing here knows what a
 *     "normal" hematocrit is, because that depends on the laboratory, the
 *     analyser and the patient.
 */

export function hasReferenceRange(
  result: Pick<BloodTestResult, 'referenceMin' | 'referenceMax'>,
): boolean {
  return isFiniteNumber(result.referenceMin) || isFiniteNumber(result.referenceMax);
}

function isFiniteNumber(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Classifies a value against the supplied bounds. Bounds are inclusive, which
 * matches how laboratories publish reference intervals. One-sided ranges (only
 * a minimum, or only a maximum) are supported.
 */
export function deriveRangeStatus(
  value: number | undefined,
  referenceMin: number | undefined,
  referenceMax: number | undefined,
): ResultRangeStatus {
  if (!isFiniteNumber(value)) return 'indeterminate';
  if (!isFiniteNumber(referenceMin) && !isFiniteNumber(referenceMax)) return 'indeterminate';

  if (isFiniteNumber(referenceMin) && value < referenceMin) return 'below_range';
  if (isFiniteNumber(referenceMax) && value > referenceMax) return 'above_range';
  return 'within_range';
}

export interface RangeGeometry {
  /** Marker position, 0–1 across the bar. */
  position: number;
  /** Start of the reference band, 0–1. */
  bandStart: number;
  /** End of the reference band, 0–1. */
  bandEnd: number;
  /** Visible domain of the bar. */
  domainMin: number;
  domainMax: number;
}

/**
 * Works out where to draw the reference band and the value marker.
 *
 * The visible domain is padded beyond the reference bounds, and widened further
 * if the value falls outside them — so an out-of-range marker is always drawn
 * in view rather than pinned to the end of the bar, where it would read as
 * "just at the limit".
 *
 * Returns `null` when there is nothing meaningful to plot; callers render the
 * no-range state instead of a misleading bar.
 */
export function computeRangeGeometry(
  value: number | undefined,
  referenceMin: number | undefined,
  referenceMax: number | undefined,
): RangeGeometry | null {
  if (!isFiniteNumber(value)) return null;
  if (!isFiniteNumber(referenceMin) || !isFiniteNumber(referenceMax)) return null;
  if (referenceMax <= referenceMin) return null;

  const spread = referenceMax - referenceMin;
  const padding = spread * 0.38;

  let domainMin = referenceMin - padding;
  let domainMax = referenceMax + padding;

  // Guarantee the marker lands inside the drawn domain with room to breathe.
  if (value < domainMin) domainMin = value - spread * 0.12;
  if (value > domainMax) domainMax = value + spread * 0.12;

  const domain = domainMax - domainMin;
  const toFraction = (n: number) => clamp((n - domainMin) / domain, 0, 1);

  return {
    position: toFraction(value),
    bandStart: toFraction(referenceMin),
    bandEnd: toFraction(referenceMax),
    domainMin,
    domainMax,
  };
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Formats a measurement for display. Fixed precision keeps columns aligned. */
export function formatValue(value: number | undefined, decimals = 1): string {
  if (!isFiniteNumber(value)) return '—';
  return value.toFixed(decimals);
}

/** "42.1 %" — a thin space before the unit reads better than none at all. */
export function formatMeasurement(value: number | undefined, unit: string, decimals = 1): string {
  if (!isFiniteNumber(value)) return '—';
  return `${value.toFixed(decimals)} ${unit}`;
}
