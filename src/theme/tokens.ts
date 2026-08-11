import { Platform } from 'react-native';

/**
 * Layout primitives. Every component sizes and spaces itself from here so the
 * whole app can be re-proportioned from one file.
 */

/** 4-based spacing scale. `space[4]` is the default gutter. */
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 32,
  8: 40,
  9: 48,
  10: 64,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

/** Horizontal page gutter. Screens never hardcode their own. */
export const screenGutter = space[5];

/** iOS HIG / Material minimum comfortable touch target. */
export const minTouchTarget = 44;

/** Height of the custom bottom bar, excluding safe-area inset. */
export const TAB_BAR_HEIGHT = 70;

/**
 * How much vertical space the bar actually occupies, including the raised centre
 * button that overhangs its top edge. Screens pad their content by this so the
 * Test button never sits on top of anything readable.
 */
export const TAB_BAR_CLEARANCE = TAB_BAR_HEIGHT + 30;

export const hairline = 1;

/**
 * Whether to hand animations to the native driver.
 *
 * react-native-web has no native animated module and warns on every animation if
 * asked for one, so web falls back to the JS driver explicitly rather than
 * noisily. Native keeps the native driver, which is where it matters.
 */
export const NATIVE_DRIVER = Platform.OS !== 'web';

export const motion = {
  /** Press feedback and other micro-interactions. */
  fast: 120,
  /** Card entrances, badge changes. */
  base: 260,
  /** Screen-level reveals and the result marker settling. */
  slow: 420,
  /** Splash hold before routing on. */
  splash: 900,
} as const;

export type SpaceToken = keyof typeof space;
export type RadiusToken = keyof typeof radius;
