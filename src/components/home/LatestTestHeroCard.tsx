import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { HOME, REVIEW_STATUS } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { BloodTestResult } from '@/types';
import { resultAccessibilityLabel } from '@/utils/a11y';
import { formatDateLong, formatTime } from '@/utils/date';

const RING = 62;
const RING_STROKE = 4;

export interface LatestTestHeroCardProps {
  result: BloodTestResult;
  onPress: () => void;
}

/**
 * The dashboard's focal card: a navy panel carrying the date of the latest test,
 * its review state, and the single action that matters.
 *
 * The ring is a completion indicator for the *test*, not a score — it is full
 * because analysis and review have finished. It is paired with a check and the
 * review label so it never has to be interpreted on its own.
 */
export function LatestTestHeroCard({ result, onPress }: LatestTestHeroCardProps) {
  const { palette, elevation } = useTheme();
  const review = REVIEW_STATUS[result.reviewStatus];
  const complete = result.reviewStatus === 'reviewed' || result.reviewStatus === 'released';
  const circumference = Math.PI * (RING - RING_STROKE);

  return (
    <Touchable
      onPress={onPress}
      pressScale={0.99}
      focusRadius={radius.xl}
      haptic
      style={[styles.card, elevation.high, { backgroundColor: palette.brand }]}
      accessibilityRole="button"
      accessibilityLabel={resultAccessibilityLabel(result, HOME.latestEyebrow)}
      accessibilityHint="Opens the full result"
    >
      {/* One restrained wash to give the navy panel depth. */}
      <LinearGradient
        colors={['rgba(232, 238, 255, 0.16)', 'rgba(10, 31, 68, 0)']}
        start={{ x: 0.05, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.wash}
        pointerEvents="none"
      />

      <View style={styles.body}>
        <View style={styles.text}>
          <AppText variant="overline" color="rgba(255,255,255,0.72)">
            {HOME.latestEyebrow}
          </AppText>
          <AppText variant="title2" color={palette.inkInverse} style={styles.date}>
            {formatDateLong(result.collectedAt)}
          </AppText>
          <AppText variant="caption" color="rgba(255,255,255,0.72)" numeric>
            {formatTime(result.collectedAt)}
          </AppText>

          <View style={styles.reviewRow}>
            <Icon name={review.icon} size={13} color="rgba(255,255,255,0.9)" />
            <AppText variant="label" color="rgba(255,255,255,0.9)">
              {review.label}
            </AppText>
          </View>
        </View>

        <View style={styles.ring}>
          <Svg width={RING} height={RING}>
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={(RING - RING_STROKE) / 2}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={RING_STROKE}
              fill="none"
            />
            {complete ? (
              <Circle
                cx={RING / 2}
                cy={RING / 2}
                r={(RING - RING_STROKE) / 2}
                stroke={palette.inkInverse}
                strokeWidth={RING_STROKE}
                fill="none"
                strokeLinecap="round"
                // Three quarters of the ring, rotated to start at the top —
                // a designed arc rather than a live progress read-out.
                strokeDasharray={`${circumference * 0.75} ${circumference}`}
                transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
              />
            ) : null}
          </Svg>
          <View style={styles.ringGlyph}>
            <Icon
              name={complete ? 'check' : 'clock'}
              size={22}
              color={palette.inkInverse}
            />
          </View>
        </View>
      </View>

      <View style={styles.action}>
        <AppText variant="label" color={palette.inkInverse}>
          {HOME.viewResults}
        </AppText>
        <Icon name="arrow-right" size={16} color={palette.inkInverse} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: space[5],
    overflow: 'hidden',
  },
  wash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
  },
  text: {
    flex: 1,
    gap: 2,
  },
  date: {
    marginTop: space[2],
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    marginTop: space[3],
  },
  ring: {
    width: RING,
    height: RING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringGlyph: {
    position: 'absolute',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[2],
    marginTop: space[5],
    paddingVertical: space[2] + 2,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
});
