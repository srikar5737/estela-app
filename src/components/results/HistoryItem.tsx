import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { RANGE_STATUS, REVIEW_STATUS } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';
import type { BloodTestResult } from '@/types';
import { resultAccessibilityLabel } from '@/utils/a11y';
import { formatDate } from '@/utils/date';
import { formatValue } from '@/utils/range';

import { rangeStatusColors, reviewStatusColors } from './statusColors';

export interface HistoryItemProps {
  result: BloodTestResult;
  onPress: () => void;
  last?: boolean;
}

/**
 * One row in the history list.
 *
 * Both statuses appear on every row — the range icon in the leading tile, the
 * review state as a small line underneath — because "42.1, in range" and "42.1,
 * in range, nobody has looked at it yet" are different things to know.
 */
export function HistoryItem({ result, onPress, last = false }: HistoryItemProps) {
  const { palette } = useTheme();
  const rangeColors = rangeStatusColors(palette, result.rangeStatus);
  const reviewColors = reviewStatusColors(palette, result.reviewStatus);
  const range = RANGE_STATUS[result.rangeStatus];
  const review = REVIEW_STATUS[result.reviewStatus];

  return (
    <Touchable
      onPress={onPress}
      pressScale={1}
      focusRadius={radius.md}
      accessibilityRole="button"
      accessibilityLabel={resultAccessibilityLabel(result)}
      accessibilityHint="Opens the full result"
    >
      <View
        style={[
          styles.row,
          !last ? { borderBottomWidth: StyleSheet.hairlineWidth } : null,
          { borderBottomColor: palette.border },
        ]}
      >
        <View
          style={[
            styles.tile,
            { backgroundColor: rangeColors.bg, borderColor: rangeColors.border },
          ]}
        >
          <Icon name={range.icon} size={17} color={rangeColors.fg} />
        </View>

        <View style={styles.text}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {result.displayName}
          </AppText>
          <AppText variant="caption" tone="muted">
            {formatDate(result.collectedAt)}
          </AppText>
          <View style={styles.reviewRow}>
            <Icon name={review.icon} size={11} color={reviewColors.fg} />
            <AppText variant="caption" color={reviewColors.fg} numberOfLines={1}>
              {review.shortLabel}
            </AppText>
          </View>
        </View>

        <View style={styles.trailing}>
          <View style={styles.value}>
            <AppText variant="title3" numeric>
              {formatValue(result.value)}
            </AppText>
            {/* No unit next to an em dash — there is no measurement to qualify. */}
            {typeof result.value === 'number' ? (
              <AppText variant="caption" tone="muted">
                {result.unit}
              </AppText>
            ) : null}
          </View>
          <AppText variant="caption" color={rangeColors.fg} align="right" numberOfLines={1}>
            {range.shortLabel}
          </AppText>
        </View>

        <Icon name="chevron-right" size={18} color={palette.inkMuted} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: minTouchTarget + space[4],
    paddingVertical: space[4],
  },
  tile: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 1,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  trailing: {
    alignItems: 'flex-end',
    gap: 1,
    // Keeps the status caption from squeezing the test name on narrow phones.
    maxWidth: 118,
  },
  value: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
});
