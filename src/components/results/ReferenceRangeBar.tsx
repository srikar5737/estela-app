import { useEffect, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { MEDICAL } from '@/constants/copy';
import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { NATIVE_DRIVER, radius, space } from '@/theme/tokens';
import type { BloodTestResult } from '@/types';
import { computeRangeGeometry, formatValue } from '@/utils/range';

import { rangeStatusColors } from './statusColors';

const TRACK_HEIGHT = 8;
const MARKER_SIZE = 16;
const LABEL_WIDTH = 40;

export interface ReferenceRangeBarProps {
  result: BloodTestResult;
  /** Hides the numeric bound labels in tight layouts. */
  compact?: boolean;
}

/**
 * A value plotted against the reference range supplied with the test.
 *
 * Design notes:
 *  · Not a gauge. A dial implies a target and a red zone, neither of which is a
 *    truthful way to present a measurement to a patient.
 *  · The visible domain widens if the value falls outside the range, so an
 *    out-of-range marker sits clearly outside the band instead of pinning to the
 *    end of the track where it would read as "just at the limit".
 *  · Hidden from screen readers: the value, the status and the range are all
 *    announced as text by the surrounding card, and a bar adds nothing spoken.
 *
 * When no range was supplied, this renders an honest note rather than a bar with
 * invented bounds.
 */
export function ReferenceRangeBar({ result, compact = false }: ReferenceRangeBarProps) {
  const { palette } = useTheme();
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const slide = useAnimatedValue(0);

  const geometry = computeRangeGeometry(result.value, result.referenceMin, result.referenceMax);
  const statusColors = rangeStatusColors(palette, result.rangeStatus);

  const markerX = geometry ? geometry.position * trackWidth - MARKER_SIZE / 2 : 0;

  useEffect(() => {
    if (!geometry || trackWidth === 0) return;

    if (reducedMotion) {
      slide.setValue(markerX);
      return;
    }

    // Settles rather than snaps — the movement is what shows the value's
    // relationship to the band.
    const animation = Animated.spring(slide, {
      toValue: markerX,
      damping: 18,
      stiffness: 140,
      mass: 0.8,
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [markerX, trackWidth, geometry, reducedMotion, slide]);

  if (!geometry) {
    return (
      <View
        style={[styles.noRange, { backgroundColor: palette.surfaceMuted, borderColor: palette.border }]}
      >
        <AppText variant="caption" tone="muted">
          {MEDICAL.noReferenceRangeNote}
        </AppText>
      </View>
    );
  }

  const bandLeft = geometry.bandStart * trackWidth;
  const bandWidth = (geometry.bandEnd - geometry.bandStart) * trackWidth;

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View
        style={styles.track}
        onLayout={(event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width)}
      >
        <View style={[styles.rail, { backgroundColor: palette.surfaceMuted }]} />

        {trackWidth > 0 ? (
          <>
            {/* The reference band itself. */}
            <View
              style={[
                styles.band,
                {
                  left: bandLeft,
                  width: bandWidth,
                  backgroundColor: palette.within.bg,
                  borderColor: palette.within.border,
                },
              ]}
            />

            {/* Ticks mark where the supplied bounds actually fall. */}
            <View style={[styles.tick, { left: bandLeft, backgroundColor: palette.borderStrong }]} />
            <View
              style={[
                styles.tick,
                { left: bandLeft + bandWidth - 1.5, backgroundColor: palette.borderStrong },
              ]}
            />

            <Animated.View
              style={[
                styles.marker,
                {
                  backgroundColor: statusColors.fg,
                  borderColor: palette.surface,
                  transform: [{ translateX: slide }],
                },
              ]}
            />
          </>
        ) : null}
      </View>

      {!compact && trackWidth > 0 ? (
        <View style={styles.labels}>
          <View style={[styles.label, { left: bandLeft - LABEL_WIDTH / 2 }]}>
            <AppText variant="caption" tone="muted" align="center" numeric>
              {formatValue(result.referenceMin)}
            </AppText>
          </View>
          <View style={[styles.label, { left: bandLeft + bandWidth - LABEL_WIDTH / 2 }]}>
            <AppText variant="caption" tone="muted" align="center" numeric>
              {formatValue(result.referenceMax)}
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: MARKER_SIZE,
    justifyContent: 'center',
  },
  rail: {
    height: TRACK_HEIGHT,
    borderRadius: radius.pill,
  },
  band: {
    position: 'absolute',
    height: TRACK_HEIGHT,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tick: {
    position: 'absolute',
    width: 3,
    height: TRACK_HEIGHT + 6,
    borderRadius: radius.pill,
  },
  marker: {
    position: 'absolute',
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderRadius: radius.pill,
    borderWidth: 3,
  },
  labels: {
    height: 18,
    marginTop: space[1],
  },
  label: {
    position: 'absolute',
    width: LABEL_WIDTH,
  },
  noRange: {
    padding: space[3],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
