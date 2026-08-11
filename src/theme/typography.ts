// Deep imports rather than the package root: the barrel pulls all 19 Inter
// faces (including italics) into the bundle, roughly 6 MB of fonts for the four
// weights this app actually sets.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Platform, type TextStyle } from 'react-native';

/**
 * Inter, in four weights. Swapping the typeface is a two-line change here —
 * every text style below refers to these family constants, never to a literal.
 */
export const fontAssets = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} as const;

/**
 * On web the family name carries a fallback stack, so text stays legible if the
 * webfont is slow or blocked instead of rendering in whatever the browser picks
 * by default. Native needs the bare registered name.
 */
const WEB_FALLBACKS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const family = (name: string) => (Platform.OS === 'web' ? `${name}, ${WEB_FALLBACKS}` : name);

export const fontFamily = {
  regular: family('Inter_400Regular'),
  medium: family('Inter_500Medium'),
  semibold: family('Inter_600SemiBold'),
  bold: family('Inter_700Bold'),
} as const;

/**
 * Digits that never change width, so a result value doesn't shift as it
 * animates and history rows stay optically aligned.
 * (iOS and web honour this; on Android it degrades harmlessly to Inter's
 * near-uniform default figures.)
 */
export const tabularNumbers: TextStyle = { fontVariant: ['tabular-nums'] };

/**
 * One ramp, seven steps. Sizes are deliberately far apart so hierarchy comes
 * from scale rather than from a crowd of near-identical sizes.
 */
export const type = {
  /** The result value on the detail screen. */
  display: {
    fontFamily: fontFamily.semibold,
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: -1.8,
  },
  /** The result value on the dashboard card; screen titles. */
  title1: {
    fontFamily: fontFamily.semibold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.9,
  },
  /** Screen headings. */
  title2: {
    fontFamily: fontFamily.semibold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  /** Card headings, list row titles. */
  title3: {
    fontFamily: fontFamily.semibold,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  /** Body copy, explanations. */
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  bodyStrong: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  /** Supporting text, dates, disclaimers. */
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    letterSpacing: 0,
  },
  /** Badge text, field labels, button labels. */
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  /** Section eyebrows — "LATEST RESULT". */
  overline: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, TextStyle>;

export type TypeToken = keyof typeof type;
