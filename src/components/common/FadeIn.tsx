import { useEffect, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motion, NATIVE_DRIVER } from '@/theme/tokens';

export interface FadeInProps {
  children: ReactNode;
  /** Stagger, in milliseconds. Sequential cards get 0, 60, 120… */
  delay?: number;
  /** Distance the content rises as it appears. */
  offset?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Entrance animation for cards and sections: a short rise and fade, staggered so
 * a screen assembles rather than snapping into place.
 *
 * Under reduced motion the content is simply present from the first frame — no
 * animation, no delay, nothing to wait for.
 */
export function FadeIn({ children, delay = 0, offset = 10, style }: FadeInProps) {
  const reducedMotion = useReducedMotion();
  const progress = useAnimatedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }

    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: motion.base,
      delay,
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, delay, reducedMotion]);

  return (
    <Animated.View
      style={[
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [offset, 0],
              }),
            },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
