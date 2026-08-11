import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';
import type { IconName } from '@/types';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { Touchable } from './Touchable';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Replaces the chevron — for switches, values, or badges. */
  right?: ReactNode;
  onPress?: () => void;
  /** Hides the chevron on a row that opens nothing. */
  showChevron?: boolean;
  /** Last row in a group: drops the divider. */
  last?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

/**
 * The settings-style row used across Profile and the legal screens. Grouped rows
 * share one card, so the divider is inset to line up with the text rather than
 * running edge to edge.
 */
export function ListRow({
  title,
  subtitle,
  icon,
  right,
  onPress,
  showChevron,
  last = false,
  accessibilityLabel,
  accessibilityHint,
}: ListRowProps) {
  const { palette } = useTheme();
  const interactive = Boolean(onPress);
  const chevron = showChevron ?? interactive;

  const content = (
    <View style={styles.row}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: palette.surfaceMuted }]}>
          <Icon name={icon} size={16} color={palette.inkSecondary} />
        </View>
      ) : null}

      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={3}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {right}
      {chevron ? <Icon name="chevron-right" size={18} color={palette.inkMuted} /> : null}
    </View>
  );

  const body = (
    <View style={[!last ? { borderBottomWidth: StyleSheet.hairlineWidth } : null, { borderBottomColor: palette.border }]}>
      {content}
    </View>
  );

  if (!interactive) return body;

  return (
    <Touchable
      onPress={onPress}
      pressScale={1}
      focusRadius={radius.sm}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
    >
      {body}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: minTouchTarget + space[2],
    paddingVertical: space[3],
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
