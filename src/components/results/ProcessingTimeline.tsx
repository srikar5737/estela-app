import { useEffect } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { NATIVE_DRIVER, radius, space } from '@/theme/tokens';
import type { ProcessingStage } from '@/types';
import { formatTime } from '@/utils/date';

const DOT = 26;

export interface ProcessingTimelineProps {
  stages: ProcessingStage[];
}

/**
 * The sample's journey from the analyser to the patient's record — the one place
 * the hardware and the app visibly connect.
 *
 * The progress bar on the active stage is a simulation, and the screen that hosts
 * this says so. Nothing here reads live device state.
 */
export function ProcessingTimeline({ stages }: ProcessingTimelineProps) {
  return (
    <View>
      {stages.map((stage, index) => (
        <Stage key={stage.id} stage={stage} last={index === stages.length - 1} />
      ))}
    </View>
  );
}

function Stage({ stage, last }: { stage: ProcessingStage; last: boolean }) {
  const { palette } = useTheme();
  const reducedMotion = useReducedMotion();
  const pulse = useAnimatedValue(0);
  const fill = useAnimatedValue(0);

  const active = stage.state === 'active';
  const complete = stage.state === 'complete';

  useEffect(() => {
    if (!active || reducedMotion) {
      pulse.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(pulse, { toValue: 0, duration: 1100, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, reducedMotion, pulse]);

  useEffect(() => {
    const target = stage.progress ?? 0;
    if (reducedMotion) {
      fill.setValue(target);
      return;
    }
    const animation = Animated.timing(fill, {
      toValue: target,
      duration: 720,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [stage.progress, reducedMotion, fill]);

  const dotColor = complete
    ? palette.within.fg
    : active
      ? palette.accent
      : palette.surfaceMuted;
  const tone = complete || active ? 'primary' : 'muted';

  return (
    <View style={styles.stage}>
      <View style={styles.rail}>
        <View style={styles.dotWrap}>
          {active && !reducedMotion ? (
            <Animated.View
              style={[
                styles.halo,
                {
                  backgroundColor: palette.accent,
                  opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.22, 0] }),
                  transform: [
                    { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.75] }) },
                  ],
                },
              ]}
            />
          ) : null}
          <View
            style={[
              styles.dot,
              {
                backgroundColor: complete || active ? dotColor : palette.surface,
                borderColor: complete || active ? dotColor : palette.borderStrong,
              },
            ]}
          >
            {complete ? <Icon name="check" size={13} color={palette.surface} /> : null}
            {active ? <View style={[styles.core, { backgroundColor: palette.surface }]} /> : null}
          </View>
        </View>

        {!last ? (
          <View
            style={[
              styles.connector,
              { backgroundColor: complete ? palette.within.fg : palette.border },
            ]}
          />
        ) : null}
      </View>

      <View style={[styles.body, last ? null : styles.bodySpacing]}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" tone={tone} style={styles.title}>
            {stage.title}
          </AppText>
          {stage.at ? (
            <AppText variant="caption" tone="muted" numeric>
              {formatTime(stage.at)}
            </AppText>
          ) : null}
        </View>

        <AppText variant="caption" tone="muted">
          {stage.detail}
        </AppText>

        {active && typeof stage.progress === 'number' ? (
          <View
            style={[styles.progressTrack, { backgroundColor: palette.surfaceMuted }]}
            accessibilityRole="progressbar"
            accessibilityValue={{ now: Math.round(stage.progress * 100), min: 0, max: 100 }}
          >
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: palette.accent,
                  width: fill.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flexDirection: 'row',
    gap: space[4],
  },
  rail: {
    alignItems: 'center',
    width: DOT,
  },
  dotWrap: {
    width: DOT,
    height: DOT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  connector: {
    flex: 1,
    width: 2,
    marginVertical: 4,
    borderRadius: radius.pill,
    minHeight: 20,
  },
  body: {
    flex: 1,
    paddingTop: 2,
    gap: 2,
  },
  bodySpacing: {
    paddingBottom: space[6],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  title: {
    flex: 1,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    marginTop: space[3],
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: radius.pill,
  },
});
