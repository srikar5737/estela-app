import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '@/types';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { Touchable } from './Touchable';

interface BaseButtonProps {
  label: string;
  onPress?: () => void;
  /** Trailing icon — usually a chevron or arrow on a forward action. */
  icon?: IconName;
  disabled?: boolean;
  /** Stretch to the container width. */
  block?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

const shared = StyleSheet.create({
  base: {
    minHeight: minTouchTarget,
    borderRadius: radius.lg,
    paddingHorizontal: space[5],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
});

/** The single strongest action on a screen. There should only be one. */
export function PrimaryButton({
  label,
  onPress,
  icon,
  disabled,
  block = true,
  style,
  accessibilityHint,
}: BaseButtonProps) {
  const { palette } = useTheme();

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      haptic
      focusRadius={radius.lg}
      wrapperStyle={block ? styles.block : undefined}
      style={[
        shared.base,
        { backgroundColor: palette.brand },
        block ? styles.block : styles.inline,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      <AppText variant="bodyStrong" color={palette.inkInverse}>
        {label}
      </AppText>
      {icon ? <Icon name={icon} size={17} color={palette.inkInverse} /> : null}
    </Touchable>
  );
}

/** Secondary path — same footprint, quieter voice. */
export function SecondaryButton({
  label,
  onPress,
  icon,
  disabled,
  block = true,
  style,
  accessibilityHint,
}: BaseButtonProps) {
  const { palette } = useTheme();

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      focusRadius={radius.lg}
      wrapperStyle={block ? styles.block : undefined}
      style={[
        shared.base,
        {
          backgroundColor: palette.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: palette.borderStrong,
        },
        block ? styles.block : styles.inline,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      <AppText variant="bodyStrong">{label}</AppText>
      {icon ? <Icon name={icon} size={17} color={palette.ink} /> : null}
    </Touchable>
  );
}

/** Lowest-emphasis action — inline links, "See all", dismissals. */
export function TextButton({
  label,
  onPress,
  icon,
  disabled,
  style,
  centered = false,
  accessibilityHint,
}: Omit<BaseButtonProps, 'block'> & { centered?: boolean }) {
  const { palette } = useTheme();

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      pressScale={1}
      focusRadius={radius.sm}
      wrapperStyle={centered ? styles.centered : undefined}
      style={[styles.textButton, style]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      <AppText variant="label" tone="accent">
        {label}
      </AppText>
      {icon ? <Icon name={icon} size={15} color={palette.accent} /> : null}
    </Touchable>
  );
}

export interface IconButtonProps {
  icon: IconName;
  onPress?: () => void;
  /** Required — an icon-only control has no visible label to fall back on. */
  accessibilityLabel: string;
  /** Small count shown in the corner, e.g. unread notifications. */
  badgeCount?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Icon-only control, sized to the minimum comfortable touch target. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  badgeCount,
  disabled,
  style,
}: IconButtonProps) {
  const { palette } = useTheme();
  const showBadge = typeof badgeCount === 'number' && badgeCount > 0;

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      pressScale={0.94}
      focusRadius={radius.pill}
      style={[
        styles.iconButton,
        { backgroundColor: palette.surface, borderColor: palette.border },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        showBadge ? `${accessibilityLabel}, ${badgeCount} unread` : accessibilityLabel
      }
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      <Icon name={icon} size={19} color={palette.ink} />
      {showBadge ? (
        <View style={[styles.badge, { backgroundColor: palette.accent }]}>
          <AppText variant="overline" color={palette.inkInverse} style={styles.badgeText} numeric>
            {badgeCount > 9 ? '9+' : String(badgeCount)}
          </AppText>
        </View>
      ) : null}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  block: {
    alignSelf: 'stretch',
  },
  inline: {
    alignSelf: 'flex-start',
  },
  centered: {
    alignSelf: 'center',
  },
  textButton: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[1],
  },
  iconButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 17,
    height: 17,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    letterSpacing: 0,
  },
});
