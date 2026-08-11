import type { IconName, ResultRangeStatus, ResultReviewStatus } from '@/types';

import type { CategoryTone, Palette, StatusColors } from './palette';

/**
 * The app's semantic health states, and the single place they are turned into
 * colour and iconography.
 *
 * Two rules this layer exists to enforce:
 *
 *  1. **No hue carries meaning on its own.** Every state also resolves to an
 *     icon, and callers always render a label beside it.
 *  2. **Neither direction out of range is styled as worse than the other.**
 *     Both resolve to peach — attention without alarm. Red is reserved for
 *     genuine failures like a lost connection.
 *
 * Wording lives in `constants/copy.ts` so the medical language stays reviewable
 * in one file; this module owns only the visual mapping.
 */
export type HealthState =
  | 'within_range'
  | 'below_range'
  | 'above_range'
  | 'attention'
  | 'processing'
  | 'unknown';

/**
 * Adapts the tested range classification onto the broader presentation model.
 * `indeterminate` becomes `unknown` — it is never promoted to a positive state.
 */
export function healthStateFromRange(status: ResultRangeStatus): HealthState {
  switch (status) {
    case 'within_range':
      return 'within_range';
    case 'below_range':
      return 'below_range';
    case 'above_range':
      return 'above_range';
    case 'indeterminate':
      return 'unknown';
  }
}

export function healthStateColors(palette: Palette, state: HealthState): StatusColors {
  switch (state) {
    case 'within_range':
      return palette.within;
    case 'below_range':
    case 'above_range':
    case 'attention':
      return palette.outside;
    case 'processing':
      return palette.pending;
    case 'unknown':
      return palette.indeterminate;
  }
}

export function healthStateIcon(state: HealthState): IconName {
  switch (state) {
    case 'within_range':
      return 'check';
    case 'below_range':
      return 'arrow-down';
    case 'above_range':
      return 'arrow-up';
    case 'attention':
      return 'alert-circle';
    case 'processing':
      return 'loader';
    case 'unknown':
      return 'help-circle';
  }
}

/** Review status sits on its own periwinkle/neutral axis. */
export function reviewStateColors(palette: Palette, status: ResultReviewStatus): StatusColors {
  switch (status) {
    case 'reviewed':
    case 'released':
      return palette.reviewed;
    case 'awaiting_review':
    case 'processing':
      return palette.pending;
  }
}

/** Resolves a named pastel category surface. */
export function categoryColors(palette: Palette, tone: CategoryTone): StatusColors {
  return palette.category[tone];
}
