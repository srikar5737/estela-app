import { healthStateColors, healthStateFromRange, reviewStateColors } from '@/theme/healthState';
import type { Palette, StatusColors } from '@/theme/palette';
import type { ResultRangeStatus, ResultReviewStatus } from '@/types';

/**
 * Result-path colour lookups, delegating to the single mapping layer in
 * `theme/healthState.ts`. Kept as named helpers because the results components
 * read better calling these than composing two functions at every call site.
 */

export function rangeStatusColors(palette: Palette, status: ResultRangeStatus): StatusColors {
  return healthStateColors(palette, healthStateFromRange(status));
}

export function reviewStatusColors(palette: Palette, status: ResultReviewStatus): StatusColors {
  return reviewStateColors(palette, status);
}
