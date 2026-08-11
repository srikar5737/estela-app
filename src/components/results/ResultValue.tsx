import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { space } from '@/theme/tokens';
import { formatValue } from '@/utils/range';

export interface ResultValueProps {
  value: number | undefined;
  unit: string;
  /** `card` for the dashboard, `detail` for the result screen's hero number. */
  size?: 'card' | 'detail';
}

/**
 * The measurement itself. The unit is set smaller and sits on the number's
 * baseline, so the figure carries the weight without the unit being lost.
 */
export function ResultValue({ value, unit, size = 'card' }: ResultValueProps) {
  const detail = size === 'detail';

  return (
    <View style={styles.row}>
      <AppText variant={detail ? 'display' : 'title1'} numeric>
        {formatValue(value)}
      </AppText>
      <AppText
        variant={detail ? 'title2' : 'title3'}
        tone="muted"
        style={detail ? styles.unitDetail : styles.unitCard}
      >
        {unit}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space[2],
  },
  // Nudged off the true baseline so the unit sits optically level with the
  // number's lower edge rather than its descender line.
  unitCard: {
    paddingBottom: 4,
  },
  unitDetail: {
    paddingBottom: 8,
  },
});
