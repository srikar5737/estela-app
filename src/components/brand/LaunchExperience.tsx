import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { BRAND } from '@/theme/brand';
import { colors } from '@/theme/palette';
import { useTheme } from '@/theme/ThemeProvider';
import { motion, NATIVE_DRIVER, space } from '@/theme/tokens';

import { BrandLogo } from './BrandLogo';
import { TulipMark } from './TulipMark';

/**
 * The launch sequence from the founder's sketch: the flower opens, the phrase
 * gets its own moment, then the name takes over for the hand-off.
 *
 *   bloom ──────────► phrase ──────────► hand-off ──────────► done
 *   0            900ms             2100ms               2520ms     2720ms
 *
 * The phrase never appears anywhere else in the app, so it gets a beat entirely
 * to itself — nothing else moves on screen while it's in, held, or fading out.
 * The hold is deliberately unhurried (700ms) so the words can land before the
 * scene moves on. Only once the phrase has fully exited does the wordmark take
 * over. The tulip then settles into roughly the position it occupies in
 * `BrandHeader`, so the hand-off to the dashboard reads as the same mark
 * staying put rather than one mark being swapped for another.
 *
 * Under reduced motion the mark and phrase are simply present together and the
 * whole thing collapses to a short hold — no scaling, no petal movement, and
 * the wordmark is skipped here entirely, since it appears again a moment later
 * in `BrandHeader` and showing it twice buys nothing for someone who asked for
 * less motion, not less information.
 */

/** Petals opening, mark easing in. */
const BLOOM_MS = motion.splash;
/** The phrase's own entrance, hold, and exit. */
const PHRASE_IN_MS = 280;
/** Unhurried pause — the words need space to land before the scene moves on. */
const PHRASE_HOLD_MS = 700;
const PHRASE_OUT_MS = 220;
/** Wordmark easing up beneath the settled mark. */
const REVEAL_MS = motion.slow;
/** Static hold once everything has settled, before handing off. */
const HOLD_MS = 200;
const TOTAL_MS = BLOOM_MS + PHRASE_IN_MS + PHRASE_HOLD_MS + PHRASE_OUT_MS + REVEAL_MS + HOLD_MS;
const REDUCED_TOTAL_MS = 700;

export interface LaunchExperienceProps {
  /** Called once the sequence has finished. */
  onDone: () => void;
}

export function LaunchExperience({ onDone }: LaunchExperienceProps) {
  const { palette } = useTheme();
  const reducedMotion = useReducedMotion();

  /** Drives the petals opening and the mark easing in. */
  const bloom = useAnimatedValue(0);
  /** Drives the phrase's own entrance and exit — 0 → 1 → 2, never retracing, so
   *  entrance and exit motion never have to fight over the same range. */
  const phrase = useAnimatedValue(0);
  /** Drives the wordmark revealing beneath the mark, and the mark's final settle. */
  const reveal = useAnimatedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      bloom.setValue(1);
      phrase.setValue(1);
      // `reveal` stays at 0 — the wordmark stays off on this screen; see the
      // reduced-motion note above.
      const timer = setTimeout(onDone, REDUCED_TOTAL_MS);
      return () => clearTimeout(timer);
    }

    const animation = Animated.sequence([
      Animated.timing(bloom, {
        toValue: 1,
        duration: BLOOM_MS,
        // Opens briskly then settles, rather than easing to a stop the whole way.
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.sequence([
        Animated.timing(phrase, {
          toValue: 1,
          duration: PHRASE_IN_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.delay(PHRASE_HOLD_MS),
        Animated.timing(phrase, {
          toValue: 2,
          duration: PHRASE_OUT_MS,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]),
      Animated.timing(reveal, {
        toValue: 1,
        duration: REVEAL_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);

    animation.start();
    const timer = setTimeout(onDone, TOTAL_MS);

    return () => {
      animation.stop();
      clearTimeout(timer);
    };
  }, [bloom, phrase, reveal, reducedMotion, onDone]);

  return (
    <View style={[styles.root, { backgroundColor: palette.canvas }]}>
      {/* A single soft radial wash behind the mark — the only gradient here. */}
      <LinearGradient
        colors={['rgba(232, 238, 255, 0.9)', 'rgba(245, 247, 250, 0)']}
        start={{ x: 0.5, y: 0.18 }}
        end={{ x: 0.5, y: 0.75 }}
        style={styles.wash}
        pointerEvents="none"
      />

      <View style={styles.stack}>
        <Animated.View
          style={{
            opacity: bloom.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
            transform: [
              { scale: bloom.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
              // Lifts slightly as the wordmark appears beneath it.
              { translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
            ],
          }}
        >
          <TulipMark
            size={92}
            color={palette.brand}
            bloom={bloom}
            accessibilityLabel={`${BRAND.appName} logo`}
          />
        </Animated.View>

        {/* Two independently-animated rows in normal flow, not an overlay — the
            block's height never jumps as one fades out and the other fades in. */}
        <View style={styles.caption}>
          <Animated.View
            style={{
              opacity: phrase.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
              transform: [
                {
                  // Slides up on the way in, holds flat on the way out — a fade in
                  // place reads as the phrase settling rather than leaving the
                  // stage, which would compete with the wordmark's entrance right
                  // after it.
                  translateY: phrase.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: [10, 0, 0],
                  }),
                },
                {
                  // Gentle scale-in on entrance only; holds at 1 on exit so it
                  // fades in-place without appearing to shrink away.
                  scale: phrase.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: [0.96, 1, 1],
                  }),
                },
              ],
            }}
          >
            <AppText variant="title2" tone="brand" align="center" style={styles.phrase}>
              {BRAND.launchPhrase}
            </AppText>
          </Animated.View>

          <Animated.View
            style={{
              opacity: reveal,
              transform: [
                { translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
              ],
            }}
          >
            <BrandLogo variant="wordmark" size="lg" />
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.lightGray,
  },
  stack: {
    alignItems: 'center',
  },
  caption: {
    alignItems: 'center',
    marginTop: space[5],
    gap: space[3],
  },
  phrase: {
    letterSpacing: 0.2,
  },
});
