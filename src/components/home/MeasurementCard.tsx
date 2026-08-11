import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { categoryColors, healthStateColors, healthStateIcon } from '@/theme/healthState';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { Measurement } from '@/types';

export interface MeasurementCardProps {
  measurement: Measurement;
  onPress?: () => void;
  /** Fixed width for the horizontal row; omit to fill the container. */
  width?: number;
}

/**
 * One health category on a pastel surface.
 *
 * The status dot is backed by both the qualitative label beside it and a state
 * icon, so "Good" versus "Low" never rests on the colour of a 7 pt circle.
 */
export function MeasurementCard({ measurement, onPress, width }: MeasurementCardProps) {
  const { palette } = useTheme();
  const tone = categoryColors(palette, measurement.tone);
  const state = healthStateColors(palette, measurement.state);

  const label = `${measurement.name}, ${measurement.value}${
    measurement.unit ? ` ${measurement.unit}` : ''
  }, ${measurement.statusLabel}.`;

  const content = (
    <View
      style={[
        styles.card,
        { backgroundColor: tone.bg, borderColor: tone.border },
        width ? { width } : styles.fill,
      ]}
    >
      <View style={[styles.iconTile, { backgroundColor: palette.surface }]}>
        <Icon name={measurement.icon} size={16} color={tone.fg} />
      </View>

      <AppText variant="caption" color={tone.fg} numberOfLines={2} style={styles.name}>
        {measurement.name}
      </AppText>

      <View style={styles.valueRow}>
        <AppText variant="title2" numeric>
          {measurement.value}
        </AppText>
        {measurement.unit ? (
          <AppText variant="caption" tone="secondary" style={styles.unit}>
            {measurement.unit}
          </AppText>
        ) : null}
      </View>

      <View style={styles.statusRow}>
        <Icon name={healthStateIcon(measurement.state)} size={11} color={state.fg} />
        <AppText variant="caption" color={state.fg} numberOfLines={1}>
          {measurement.statusLabel}
        </AppText>
      </View>
    </View>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityRole="summary" accessibilityLabel={label}>
        {content}
      </View>
    );
  }

  return (
    <Touchable
      onPress={onPress}
      pressScale={0.98}
      focusRadius={radius.lg}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens your health trends"
    >
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space[4],
    gap: space[1],
  },
  fill: {
    flex: 1,
  },
  iconTile: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[3],
  },
  name: {
    minHeight: 32,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  unit: {
    paddingBottom: 3,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: space[1],
  },
});
