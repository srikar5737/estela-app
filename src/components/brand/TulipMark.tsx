import { Animated } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { colors } from '@/theme/palette';

/**
 * The ESTELA tulip, drawn rather than imported.
 *
 * Redrawn to match the Tulipan reference mark exactly: three petals converging
 * to a single point, no stem or leaves. It is vector for three reasons the
 * launch sequence and the navigation both depend on:
 *
 *  · it recolours — navy on light surfaces, white on the navy Test button;
 *  · it stays crisp from a 16 pt map marker to a 96 pt splash mark;
 *  · each petal is a separate path, so the bloom can open petal by petal.
 *
 * To replace the mark, change the paths here. Nothing else references them.
 */

const VIEW_BOX = 64;

/**
 * All three petals share one base point at (32, 54). The centre petal stands
 * upright and tallest, drawn on top. The left and right petals peak lower and
 * further out, their inner edges crossing the centre petal's near the top —
 * that single crossing is the small notch under the main peak — then running
 * down alongside it to the shared base, exactly as in the reference mark.
 */

/** Front petal — upright, the tallest point of the crown, drawn on top. */
const PETAL_CENTRE =
  'M32 9C39.2 16 42.9 23.9 42.9 32.5 42.9 41.2 39.2 48.3 32 54 24.8 48.3 21.1 41.2 21.1 32.5 21.1 23.9 24.8 16 32 9Z';

/** Left petal. */
const PETAL_LEFT =
  'M6.2 17.1C16.1 18.7 21 22 25 29 26 38 28 47 32 54 24 53 16 50 10.7 42.6 5.8 35.6 4.3 27 6.2 17.1Z';

/** Right petal — mirror of the left. */
const PETAL_RIGHT =
  'M57.8 17.1C47.9 18.7 43 22 39 29 38 38 36 47 32 54 40 53 48 50 53.3 42.6 58.2 35.6 59.7 27 57.8 17.1Z';

const AnimatedG = Animated.createAnimatedComponent(G);

export type TulipVariant = 'outline' | 'solid';

export interface TulipMarkProps {
  size?: number;
  /** Defaults to ESTELA Navy. Pass white for navy surfaces. */
  color?: string;
  /**
   * `outline` for headers, markers and steps; `solid` for the navy Test button
   * and the confirmation mark, where a filled shape reads better small.
   */
  variant?: TulipVariant;
  /**
   * 0 → 1 bloom progress. The side petals rotate out from the base and the whole
   * mark eases up to full opacity. Omit for a static, fully open mark.
   */
  bloom?: Animated.AnimatedInterpolation<number> | Animated.Value;
  /** Screen-reader label. Omit to leave the mark decorative. */
  accessibilityLabel?: string;
}

export function TulipMark({
  size = 32,
  color = colors.estelaNavy,
  variant = 'outline',
  bloom,
  accessibilityLabel,
}: TulipMarkProps) {
  const solid = variant === 'solid';
  const stroke = solid ? undefined : color;
  const fill = solid ? color : 'none';
  // Scales with the mark so a 16 pt marker keeps the same optical weight as a
  // 96 pt splash bloom.
  const strokeWidth = solid ? 0 : Math.max(2.4, (VIEW_BOX / size) * 1.6);

  const petalProps = {
    stroke,
    strokeWidth,
    fill,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  /** Petals start folded inward and swing out as the bloom progresses. */
  const sideRotation = (closed: number) =>
    bloom
      ? // `rotation` on a G takes degrees; origin is the shared base point all
        // three petals converge on, so each pivots where it meets the others
        // rather than around its own centre.
        (bloom as Animated.Value).interpolate({
          inputRange: [0, 1],
          outputRange: [closed, 0],
        })
      : 0;

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
    >
      <AnimatedG rotation={sideRotation(26)} originX={32} originY={54}>
        <Path d={PETAL_LEFT} {...petalProps} />
      </AnimatedG>

      <AnimatedG rotation={sideRotation(-26)} originX={32} originY={54}>
        <Path d={PETAL_RIGHT} {...petalProps} />
      </AnimatedG>

      {/* Front petal last, so it reads on top of the two that open around it. */}
      <Path d={PETAL_CENTRE} {...petalProps} />
    </Svg>
  );
}
