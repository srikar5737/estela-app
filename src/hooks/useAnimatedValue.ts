import { useState } from 'react';
import { Animated } from 'react-native';

/**
 * A stable `Animated.Value` for the lifetime of a component.
 *
 * React Native ships a hook of this name, but react-native-web does not
 * implement it — importing it from `react-native` typechecks and then throws at
 * runtime on web, taking the whole tree down. So this project uses its own.
 *
 * Lazy `useState` rather than `useRef(new Animated.Value(...)).current`: the
 * value is constructed exactly once, and nothing reads a ref during render,
 * which is what the `react-hooks/refs` rule is there to catch.
 */
export function useAnimatedValue(initialValue: number): Animated.Value {
  const [value] = useState(() => new Animated.Value(initialValue));
  return value;
}
