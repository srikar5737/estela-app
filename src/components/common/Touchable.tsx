import * as Haptics from 'expo-haptics';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { motion, NATIVE_DRIVER, radius } from '@/theme/tokens';

export interface TouchableProps extends Omit<PressableProps, 'style' | 'children'> {
  /**
   * Applied to the pressable itself — appearance, padding, radius.
   *
   * Not for layout: the pressable sits inside an animated wrapper, so `flex` and
   * `position: absolute` here resolve against that wrapper rather than the
   * parent, which silently mislays the component. Use `wrapperStyle` instead.
   */
  style?: StyleProp<ViewStyle>;
  /** Applied to the animated wrapper — use for flex sizing and positioning. */
  wrapperStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Scale at full press. 1 disables the scale entirely. */
  pressScale?: number;
  /** Corner radius of the focus ring, so it traces the component's shape. */
  focusRadius?: number;
  /** Light haptic tick on press. Off by default; on for primary actions. */
  haptic?: boolean;
}

/**
 * Press feedback for everything tappable: a small scale, a subtle dim, and a
 * keyboard focus ring on web.
 *
 * Two details worth knowing:
 *  · The scale is skipped when the OS asks for reduced motion. The dim still
 *    confirms the press, so nothing feels unresponsive.
 *  · The ring is drawn as an overlay rather than a border, so gaining focus
 *    never shifts the layout underneath it.
 */
export function Touchable({
  style,
  wrapperStyle,
  pressScale = 0.98,
  focusRadius = radius.md,
  haptic = false,
  children,
  onPressIn,
  onPressOut,
  onPress,
  disabled,
  ...rest
}: TouchableProps) {
  const { palette } = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useAnimatedValue(1);
  const [focused, setFocused] = useState(false);
  /** Suppresses the ring when focus arrived from a pointer rather than a key. */
  const lastPointerPress = useRef(0);

  const animateTo = useCallback(
    (value: number) => {
      if (reducedMotion || pressScale === 1) return;
      Animated.timing(scale, {
        toValue: value,
        duration: motion.fast,
        useNativeDriver: NATIVE_DRIVER,
      }).start();
    },
    [reducedMotion, pressScale, scale],
  );

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      lastPointerPress.current = Date.now();
      animateTo(pressScale);
      onPressIn?.(event);
    },
    [animateTo, pressScale, onPressIn],
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      animateTo(1);
      onPressOut?.(event);
    },
    [animateTo, onPressOut],
  );

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (haptic && Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
          // Haptics are a nicety; a device without them shouldn't break the tap.
        });
      }
      onPress?.(event);
    },
    [haptic, onPress],
  );

  return (
    <Animated.View style={[wrapperStyle, { transform: [{ scale }] }]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        onFocus={() => {
          if (Date.now() - lastPointerPress.current > 150) setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        style={({ pressed }) => [
          style,
          pressed && !disabled ? { opacity: 0.82 } : null,
          disabled ? { opacity: 0.44 } : null,
        ]}
        {...rest}
      >
        {children}
        {focused && !disabled ? (
          <View
            pointerEvents="none"
            style={[
              styles.ring,
              { borderColor: palette.focus, borderRadius: focusRadius + 3 },
            ]}
          />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    top: -3,
    right: -3,
    bottom: -3,
    left: -3,
    borderWidth: 2,
  },
});
