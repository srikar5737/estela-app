import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { StatusColors } from '@/theme/palette';
import { radius, space } from '@/theme/tokens';
import type { IconName } from '@/types';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface BadgeProps {
  label: string;
  icon?: IconName;
  colors: StatusColors;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

/**
 * A tinted pill carrying an icon and a label together.
 *
 * The icon is not decoration: status in this app is never communicated by colour
 * alone, so the glyph and the words both have to be there.
 */
export function Badge({ label, icon, colors, size = 'md', style }: BadgeProps) {
  const compact = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          paddingVertical: compact ? 3 : 5,
          paddingHorizontal: compact ? space[2] : space[3],
          gap: compact ? 4 : space[1] + 2,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={compact ? 11 : 13} color={colors.fg} /> : null}
      <AppText variant="label" color={colors.fg} style={compact ? styles.compactText : undefined}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  compactText: {
    fontSize: 11,
    lineHeight: 15,
  },
});
