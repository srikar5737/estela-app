import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { categoryColors } from '@/theme/healthState';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { Insight } from '@/types';

export interface InsightCardProps {
  insight: Insight;
  onPress?: () => void;
}

/**
 * One insight on a pastel surface.
 *
 * Cards without a destination render as a plain summary rather than a button with
 * nowhere to go — a chevron that does nothing is worse than no chevron.
 */
export function InsightCard({ insight, onPress }: InsightCardProps) {
  const { palette } = useTheme();
  const colors = categoryColors(palette, insight.tone);
  const interactive = Boolean(onPress);

  const body = (
    <View style={[styles.card, { backgroundColor: colors.bg, borderColor: colors.border }]}>
      <View style={[styles.iconTile, { backgroundColor: palette.surface }]}>
        <Icon name={insight.icon} size={17} color={colors.fg} />
      </View>

      <View style={styles.text}>
        <AppText variant="bodyStrong">{insight.headline}</AppText>
        <AppText variant="caption" tone="secondary">
          {insight.body}
        </AppText>
      </View>

      {interactive ? <Icon name="arrow-right" size={17} color={colors.fg} /> : null}
    </View>
  );

  if (!interactive) {
    return (
      <View accessible accessibilityRole="summary" accessibilityLabel={`${insight.headline}. ${insight.body}`}>
        {body}
      </View>
    );
  }

  return (
    <Touchable
      onPress={onPress}
      pressScale={0.99}
      focusRadius={radius.lg}
      accessibilityRole="button"
      accessibilityLabel={`${insight.headline}. ${insight.body}`}
    >
      {body}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 3,
  },
});
