/**
 * The approved ESTELA palette.
 *
 * A bright, refined medical interface: navy for brand and primary action, four
 * pastels for health categories, light gray as the canvas. There is deliberately
 * no red in the result path — a measurement outside a reference range is
 * information, not an alarm, so it reads as peach and is distinguished by icon
 * and label rather than by hue.
 *
 * Raw values live here once. Screens reference the semantic tokens below, never
 * these constants directly.
 */
export const colors = {
  estelaNavy: '#0A1F44',
  softNavy: '#1E3A72',
  periwinkle: '#E8EEFF',
  mint: '#E6F7F1',
  lavender: '#F0ECFF',
  peach: '#FFF2E3',
  lightGray: '#F5F7FA',
  darkText: '#0D1424',
} as const;

/** Supporting values derived to complete the system. */
const support = {
  white: '#FFFFFF',
  /** Secondary body copy. 7.2:1 on white. */
  muted: '#4C5670',
  /** Tertiary copy and metadata. 4.7:1 on white. */
  mutedLight: '#68738C',
  border: '#E3E8F2',
  borderStrong: '#D0D8E8',
  /** Recessed rows, input fills, skeletons. */
  sunken: '#EDF1F7',

  /** Foregrounds tuned for each pastel surface. */
  onPeriwinkle: '#123A7A',
  onMint: '#0B6551',
  onLavender: '#453A80',
  onPeach: '#8A5518',

  /** Genuine failures only — never a result status. */
  error: '#A4342B',
  errorSurface: '#FCEDEB',
  errorBorder: '#F4D5D0',
} as const;

export interface StatusColors {
  /** Text and icon colour. */
  fg: string;
  /** Tinted container behind the badge or card. */
  bg: string;
  border: string;
}

/** The four pastel category surfaces, addressable by name. */
export type CategoryTone = 'periwinkle' | 'mint' | 'lavender' | 'peach';

export interface Palette {
  /** Page background. */
  canvas: string;
  /** Cards and sheets. */
  surface: string;
  /** Recessed rows, fields, skeletons. */
  surfaceMuted: string;
  /** Navy panels — the latest-test hero, the centre nav button. */
  surfaceBrand: string;

  border: string;
  borderStrong: string;
  /** Focus ring on web. */
  focus: string;

  ink: string;
  inkSecondary: string;
  inkMuted: string;
  /** For text on navy. */
  inkInverse: string;

  /** ESTELA Navy — primary action, active navigation, key brand moments. */
  brand: string;
  /** Soft Navy — supporting icons, secondary actions, chart lines. */
  brandSecondary: string;
  /** Faint brand tint for grouped backgrounds and soft selected states. */
  brandSoft: string;
  /**
   * Interactive accent — links, unread markers, active progress. Soft Navy, so
   * it reads as the same family as the primary without competing with it.
   */
  accent: string;
  accentSoft: string;
  /** High-contrast panel, e.g. the development state selector's trigger. */
  surfaceInverse: string;

  /** Pastel category surfaces. */
  category: Record<CategoryTone, StatusColors>;

  /**
   * Range status — where a value sits against the supplied bounds.
   * Mint for inside, peach for either direction outside, neutral when unknown.
   */
  within: StatusColors;
  outside: StatusColors;
  indeterminate: StatusColors;

  /**
   * Review status — where the sample sits in the clinician workflow. Kept on a
   * separate periwinkle/navy axis on purpose: two mint badges side by side read
   * as one repeated fact when they are actually two independent ones.
   */
  reviewed: StatusColors;
  pending: StatusColors;

  /** Genuine errors. Not used for results. */
  error: StatusColors;

  shadow: string;
  /** Scrim behind sheets and modals. */
  scrim: string;
}

export const palette: Palette = {
  canvas: colors.lightGray,
  surface: support.white,
  surfaceMuted: support.sunken,
  surfaceBrand: colors.estelaNavy,

  border: support.border,
  borderStrong: support.borderStrong,
  focus: colors.softNavy,

  ink: colors.darkText,
  inkSecondary: support.muted,
  inkMuted: support.mutedLight,
  inkInverse: support.white,

  brand: colors.estelaNavy,
  brandSecondary: colors.softNavy,
  brandSoft: colors.periwinkle,
  accent: colors.softNavy,
  accentSoft: colors.periwinkle,
  surfaceInverse: colors.estelaNavy,

  category: {
    periwinkle: { fg: support.onPeriwinkle, bg: colors.periwinkle, border: '#D3DEFA' },
    mint: { fg: support.onMint, bg: colors.mint, border: '#C9EBDF' },
    lavender: { fg: support.onLavender, bg: colors.lavender, border: '#DED6FA' },
    peach: { fg: support.onPeach, bg: colors.peach, border: '#F7E0C4' },
  },

  within: { fg: support.onMint, bg: colors.mint, border: '#C9EBDF' },
  outside: { fg: support.onPeach, bg: colors.peach, border: '#F7E0C4' },
  indeterminate: { fg: support.muted, bg: support.sunken, border: support.border },

  reviewed: { fg: support.onPeriwinkle, bg: colors.periwinkle, border: '#D3DEFA' },
  pending: { fg: support.muted, bg: support.sunken, border: support.border },

  error: { fg: support.error, bg: support.errorSurface, border: support.errorBorder },

  shadow: colors.estelaNavy,
  scrim: 'rgba(10, 31, 68, 0.44)',
};

export type Elevation = {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
};

/** Two levels only — restraint reads as considered, stacked shadows read as noise. */
export const elevation: { low: Elevation; high: Elevation } = {
  low: {
    shadowColor: palette.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  high: {
    shadowColor: palette.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.09,
    shadowRadius: 24,
    elevation: 6,
  },
};
