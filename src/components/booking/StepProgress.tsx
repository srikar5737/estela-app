import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { BOOKING } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

const DOT = 22;

export interface StepProgressProps {
  /** 0-based index of the step being shown. */
  current: number;
}

/**
 * The four-step booking progress bar.
 *
 * Completed steps carry a check, the current step is filled, upcoming steps are
 * outlined — three distinct shapes, so progress is legible without relying on
 * colour. The whole bar is announced as one string, since reading four separate
 * dots aloud tells a screen-reader user nothing useful.
 */
export function StepProgress({ current }: StepProgressProps) {
  const { palette } = useTheme();
  const steps = BOOKING.steps;

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current + 1} of ${steps.length}: ${steps[current]}`}
      accessibilityValue={{ now: current + 1, min: 1, max: steps.length }}
    >
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        const reached = done || active;

        return (
          <View key={label} style={styles.step}>
            <View style={styles.dotRow}>
              {/* Connector to the previous step, drawn behind the dot. */}
              {index > 0 ? (
                <View
                  style={[
                    styles.connector,
                    { backgroundColor: reached ? palette.brand : palette.border },
                  ]}
                />
              ) : (
                <View style={styles.connectorSpacer} />
              )}

              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: reached ? palette.brand : palette.surface,
                    borderColor: reached ? palette.brand : palette.borderStrong,
                  },
                ]}
              >
                {done ? <Icon name="check" size={12} color={palette.inkInverse} /> : null}
                {active ? (
                  <View style={[styles.activeCore, { backgroundColor: palette.inkInverse }]} />
                ) : null}
              </View>

              {index < steps.length - 1 ? (
                <View
                  style={[
                    styles.connector,
                    { backgroundColor: done ? palette.brand : palette.border },
                  ]}
                />
              ) : (
                <View style={styles.connectorSpacer} />
              )}
            </View>

            <AppText
              variant="caption"
              align="center"
              color={active ? palette.brand : palette.inkMuted}
              numberOfLines={1}
              style={styles.label}
            >
              {label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  step: {
    flex: 1,
    alignItems: 'center',
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  connector: {
    flex: 1,
    height: 2,
    borderRadius: radius.pill,
  },
  connectorSpacer: {
    flex: 1,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCore: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  label: {
    marginTop: space[2],
    fontSize: 11,
  },
});
