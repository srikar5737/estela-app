import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { IconName } from '@/types';

export interface SummaryRowProps {
  icon: IconName;
  /** Primary line, e.g. the location name or the date. */
  title: string;
  /** Supporting line, e.g. the address or the time. */
  detail?: string;
  /** Right-aligned value, e.g. a price. */
  value?: string;
  last?: boolean;
}

/**
 * A confirmed-detail row, used on both the review and confirmation screens so the
 * two read as the same information rather than two different summaries.
 */
export function SummaryRow({ icon, title, detail, value, last = false }: SummaryRowProps) {
  const { palette } = useTheme();

  return (
    <View
      style={[
        styles.row,
        !last
          ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border }
          : null,
      ]}
      accessible
      accessibilityLabel={[title, detail, value].filter(Boolean).join(', ')}
    >
      <View style={[styles.iconTile, { backgroundColor: palette.brandSoft }]}>
        <Icon name={icon} size={16} color={palette.brand} />
      </View>

      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {title}
        </AppText>
        {detail ? (
          <AppText variant="caption" tone="muted" numberOfLines={2}>
            {detail}
          </AppText>
        ) : null}
      </View>

      {value ? (
        <AppText variant="bodyStrong" numeric>
          {value}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[4],
    minHeight: 44,
  },
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
