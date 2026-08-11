import { useEffect } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { NATIVE_DRIVER, radius, space } from '@/theme/tokens';
import type { IconName } from '@/types';

import { AppText } from './AppText';
import { PrimaryButton } from './Button';
import { Icon } from './Icon';

/* ------------------------------------------------------------- empty & error */

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Used wherever a list has nothing in it. Explains, rather than apologising. */
export function EmptyState({ icon, title, body, actionLabel, onAction }: EmptyStateProps) {
  const { palette } = useTheme();

  return (
    <View style={styles.state} accessibilityRole="summary">
      <View style={[styles.stateIcon, { backgroundColor: palette.surfaceMuted }]}>
        <Icon name={icon} size={22} color={palette.inkMuted} />
      </View>
      <AppText variant="title3" align="center">
        {title}
      </AppText>
      <AppText variant="body" tone="muted" align="center" style={styles.stateBody}>
        {body}
      </AppText>
      {actionLabel && onAction ? (
        <PrimaryButton label={actionLabel} onPress={onAction} block={false} />
      ) : null}
    </View>
  );
}

export interface ErrorStateProps {
  title: string;
  body: string;
  actionLabel: string;
  onRetry: () => void;
}

export function ErrorState({ title, body, actionLabel, onRetry }: ErrorStateProps) {
  const { palette } = useTheme();

  return (
    <View style={styles.state} accessibilityRole="alert">
      <View style={[styles.stateIcon, { backgroundColor: palette.error.bg }]}>
        <Icon name="wifi-off" size={22} color={palette.error.fg} />
      </View>
      <AppText variant="title3" align="center">
        {title}
      </AppText>
      <AppText variant="body" tone="muted" align="center" style={styles.stateBody}>
        {body}
      </AppText>
      <PrimaryButton label={actionLabel} onPress={onRetry} block={false} icon="refresh-cw" />
    </View>
  );
}

/* ------------------------------------------------------------------ skeleton */

export interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * A single shimmering block. Loading states are built by arranging these into
 * the shape of the real content, so the layout doesn't jump when data lands.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  radius: cornerRadius = radius.sm,
  style,
}: SkeletonProps) {
  const { palette } = useTheme();
  const reducedMotion = useReducedMotion();
  const pulse = useAnimatedValue(0.5);

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(0.75);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 720, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(pulse, { toValue: 0.5, duration: 720, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius: cornerRadius,
          backgroundColor: palette.surfaceMuted,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

/** Placeholder in the shape of the dashboard's latest-result card. */
export function ResultCardSkeleton() {
  const { palette } = useTheme();

  return (
    <View
      style={[
        styles.skeletonCard,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
      accessibilityLabel="Loading your latest result"
    >
      <Skeleton width="42%" height={11} />
      <Skeleton width="58%" height={26} style={{ marginTop: space[4] }} />
      <Skeleton width="34%" height={44} style={{ marginTop: space[3] }} />
      <Skeleton height={8} radius={radius.pill} style={{ marginTop: space[6] }} />
      <Skeleton width="70%" height={13} style={{ marginTop: space[5] }} />
      <Skeleton height={44} radius={radius.lg} style={{ marginTop: space[5] }} />
    </View>
  );
}

/** Placeholder in the shape of a history row. */
export function ListRowSkeleton() {
  const { palette } = useTheme();

  return (
    <View style={[styles.skeletonRow, { borderColor: palette.border }]}>
      <Skeleton width={40} height={40} radius={radius.md} />
      <View style={styles.skeletonRowText}>
        <Skeleton width="52%" height={14} />
        <Skeleton width="34%" height={11} style={{ marginTop: space[2] }} />
      </View>
      <Skeleton width={52} height={20} radius={radius.pill} />
    </View>
  );
}

const styles = StyleSheet.create({
  state: {
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[9],
    paddingHorizontal: space[4],
  },
  stateIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[1],
  },
  stateBody: {
    maxWidth: 320,
  },
  skeletonCard: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space[5],
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    paddingVertical: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  skeletonRowText: {
    flex: 1,
  },
});
