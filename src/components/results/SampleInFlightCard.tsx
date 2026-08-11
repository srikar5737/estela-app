import { useEffect } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { PROCESSING, REVIEW_STATUS } from '@/constants/copy';
import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { NATIVE_DRIVER, radius, space } from '@/theme/tokens';
import type { BloodTestResult } from '@/types';
import { formatRelative } from '@/utils/date';

import { ReviewStatusBadge } from './StatusBadges';

export interface SampleInFlightCardProps {
  sample: BloodTestResult;
  onPress: () => void;
  /** `hero` when there is no result to show yet, `strip` when there is. */
  variant?: 'hero' | 'strip';
}

/**
 * A sample that is still in the analyser.
 *
 * Shown as a compact strip when the patient already has a result to read, and as
 * the focal card when they don't — a first-time user whose first sample is still
 * being processed should get a designed screen, not an empty one.
 */
export function SampleInFlightCard({ sample, onPress, variant = 'strip' }: SampleInFlightCardProps) {
  const { palette, elevation } = useTheme();
  const reducedMotion = useReducedMotion();
  const pulse = useAnimatedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(0.5);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  const liveDot = (
    <View style={styles.dotWrap}>
      <Animated.View
        style={[
          styles.halo,
          {
            backgroundColor: palette.accent,
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.28, 0] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] }) }],
          },
        ]}
      />
      <View style={[styles.dot, { backgroundColor: palette.accent }]} />
    </View>
  );

  const accessibilityLabel = `${sample.displayName} sample, ${REVIEW_STATUS[sample.reviewStatus].label}, collected ${formatRelative(sample.collectedAt)}.`;

  if (variant === 'strip') {
    return (
      <Touchable
        onPress={onPress}
        pressScale={0.995}
        focusRadius={radius.lg}
        style={[
          styles.strip,
          { backgroundColor: palette.surface, borderColor: palette.border },
          elevation.low,
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Opens the sample progress"
      >
        {liveDot}
        <View style={styles.stripText}>
          <AppText variant="label">A sample is being analysed</AppText>
          <AppText variant="caption" tone="muted">
            Received {formatRelative(sample.collectedAt)}
          </AppText>
        </View>
        <Icon name="chevron-right" size={18} color={palette.inkMuted} />
      </Touchable>
    );
  }

  return (
    <Touchable
      onPress={onPress}
      pressScale={0.99}
      focusRadius={radius.xl}
      haptic
      style={[
        styles.hero,
        { backgroundColor: palette.surface, borderColor: palette.border },
        elevation.high,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Opens the sample progress"
    >
      <View style={styles.heroHeader}>
        <AppText variant="overline" tone="muted">
          Current sample
        </AppText>
        <ReviewStatusBadge status={sample.reviewStatus} size="sm" />
      </View>

      <AppText variant="title2" style={styles.heroTitle}>
        {sample.displayName}
      </AppText>
      <View style={styles.heroStatus}>
        {liveDot}
        <AppText variant="body" tone="secondary">
          {PROCESSING.stages.analysing.title}
        </AppText>
      </View>

      <View style={[styles.heroMeta, { borderTopColor: palette.border }]}>
        <View style={styles.metaRow}>
          <Icon name="clock" size={13} color={palette.inkMuted} />
          <AppText variant="caption" tone="muted">
            Received {formatRelative(sample.collectedAt)}
          </AppText>
        </View>
        {sample.deviceId ? (
          <View style={styles.metaRow}>
            <Icon name="cpu" size={13} color={palette.inkMuted} />
            <AppText variant="caption" tone="muted">
              {sample.deviceId}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={[styles.heroAction, { backgroundColor: palette.brand }]}>
        <AppText variant="bodyStrong" color={palette.inkInverse}>
          Track progress
        </AppText>
        <Icon name="arrow-right" size={17} color={palette.inkInverse} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  dotWrap: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: radius.pill,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  stripText: {
    flex: 1,
    gap: 1,
  },
  hero: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space[5],
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  heroTitle: {
    marginTop: space[5],
  },
  heroStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    marginTop: space[2],
  },
  heroMeta: {
    marginTop: space[5],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: space[2],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  heroAction: {
    marginTop: space[5],
    minHeight: 46,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
});
