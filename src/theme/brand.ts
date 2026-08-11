import type { ImageSourcePropType } from 'react-native';

/**
 * The single source of truth for brand identity.
 *
 * ── Replacing the wordmark ────────────────────────────────────────────────────
 * 1. Drop the new artwork in and run `npm run brand:assets -- --source <file>`,
 *    which re-trims it and regenerates the wordmark, monogram, icons and splash.
 * 2. Or wire artwork up by hand: repoint `source` below.
 *
 * ── Replacing the tulip ──────────────────────────────────────────────────────
 * The tulip is drawn, not imported — see `components/brand/TulipMark.tsx`. It is
 * vector so it can be recoloured for the navy nav button and animated petal by
 * petal during the launch sequence, neither of which a raster asset allows.
 * Swap that one component to change the mark everywhere.
 *
 * ── Changing the launch phrase ───────────────────────────────────────────────
 * Change `launchPhrase` below. Nothing else.
 */

export interface LogoVariant {
  source: ImageSourcePropType;
  /**
   * Used only until the asset reports its own dimensions. Keeps the first frame
   * from jumping; it does not constrain the artwork.
   */
  fallbackAspectRatio: number;
  /** Rendered height per size token. Width follows the asset's aspect ratio. */
  heights: { sm: number; md: number; lg: number };
  /** Ceiling on rendered width, so a very wide mark can't push a header open. */
  maxWidth: number;
}

/**
 * Phrases approved for the launch screen. Kept as a record so the alternatives
 * are documented in place rather than lost in a comment — only the one selected
 * by `launchPhrase` is ever rendered.
 */
export const LAUNCH_PHRASES = {
  hereForYou: 'Here for You.',
  forYou: 'For You.',
  withYou: 'With You.',
  carePersonal: 'Care, Made Personal.',
  healthClearly: 'Your Health, Clearly.',
  designedAroundYou: 'Designed Around You.',
} as const;

export const BRAND = {
  appName: 'ESTELA',
  shortName: 'Estela',
  /** Shown in Legal and Support rows. */
  companyName: 'Estela Health',
  /** Placeholder — no mailbox exists behind this yet. */
  supportEmail: 'support@estela.health',

  /** ← The one line to change to swap the launch phrase. */
  launchPhrase: LAUNCH_PHRASES.hereForYou,

  logo: {
    wordmark: {
      source: require('../../assets/branding/wordmark.png') as ImageSourcePropType,
      fallbackAspectRatio: 6.554,
      heights: { sm: 14, md: 17, lg: 26 },
      maxWidth: 200,
    },
    /** Square lift of the leading glyph. Retained for the avatar fallback. */
    monogram: {
      source: require('../../assets/branding/monogram.png') as ImageSourcePropType,
      fallbackAspectRatio: 1,
      heights: { sm: 18, md: 26, lg: 40 },
      maxWidth: 96,
    },
  } satisfies Record<string, LogoVariant>,

  legal: {
    /** Every screen that shows a result carries this. Kept to one line. */
    prototypeDisclaimer:
      'Demonstration data. Test information should be interpreted by a qualified healthcare professional and is not a diagnosis.',
    /** The longer form, shown once on the Legal & medical screen. */
    prototypeNotice:
      'ESTELA is an early-stage prototype built to demonstrate a product concept. It is not a medical device, it has not been reviewed or cleared by any regulator, and every result, measurement, location and appointment shown in it is fabricated demonstration data.',
    copyright: '© 2026 Estela Health',
  },
} as const;

export type LogoVariantName = keyof typeof BRAND.logo;
export type LogoSize = keyof LogoVariant['heights'];
