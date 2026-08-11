import { Badge } from '@/components/common/Badge';
import { RANGE_STATUS, REVIEW_STATUS } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import type { ResultRangeStatus, ResultReviewStatus } from '@/types';

import { rangeStatusColors, reviewStatusColors } from './statusColors';

export interface StatusBadgeProps {
  size?: 'sm' | 'md';
}

/**
 * Where a value sits against the supplied reference range.
 *
 * Deliberately a separate component from `ReviewStatusBadge`: the two say
 * different things, and a patient needs to be able to tell them apart at a
 * glance. A result can be inside the range and still be unreviewed.
 */
export function ResultStatusBadge({
  status,
  size = 'md',
}: StatusBadgeProps & { status: ResultRangeStatus }) {
  const { palette } = useTheme();
  const presentation = RANGE_STATUS[status];

  return (
    <Badge
      label={presentation.label}
      icon={presentation.icon}
      colors={rangeStatusColors(palette, status)}
      size={size}
    />
  );
}

/** Where the sample sits in the clinician workflow. */
export function ReviewStatusBadge({
  status,
  size = 'md',
}: StatusBadgeProps & { status: ResultReviewStatus }) {
  const { palette } = useTheme();
  const presentation = REVIEW_STATUS[status];

  return (
    <Badge
      label={presentation.label}
      icon={presentation.icon}
      colors={reviewStatusColors(palette, status)}
      size={size}
    />
  );
}
