import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { LOCATIONS } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';
import type { EstelaLocation } from '@/types';

export interface LocationCardProps {
  location: EstelaLocation;
  /** Opens the details screen. */
  onPress: () => void;
  /** Starts booking directly from the list. */
  onBook: () => void;
  highlighted?: boolean;
}

/**
 * One row in the "Near You" list.
 *
 * Open/closed is carried by an icon and the word as well as the colour, and the
 * whole row opens details while the Book button starts a booking — two distinct
 * actions, so the button is a real nested control rather than a decoration.
 */
export function LocationCard({ location, onPress, onBook, highlighted = false }: LocationCardProps) {
  const { palette } = useTheme();
  const open = location.status === 'open';
  const statusColors = open ? palette.within : palette.indeterminate;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: highlighted ? palette.brand : palette.border,
          borderWidth: highlighted ? 1.5 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <Touchable
        onPress={onPress}
        pressScale={1}
        focusRadius={radius.md}
        accessibilityRole="button"
        accessibilityLabel={`${location.name}, ${LOCATIONS.distance(location.distanceMiles)}, ${
          open ? LOCATIONS.openLabel : LOCATIONS.closedLabel
        }${open && location.closesAt ? `, ${LOCATIONS.closesAt(location.closesAt)}` : ''}`}
        accessibilityHint="Opens location details"
      >
        <View style={styles.headerRow}>
          <AppText variant="bodyStrong" numberOfLines={2} style={styles.name}>
            {location.name}
          </AppText>
          <AppText variant="caption" tone="muted" numeric>
            {LOCATIONS.distance(location.distanceMiles)}
          </AppText>
        </View>

        <AppText variant="caption" tone="muted">
          {location.addressLine1}
        </AppText>
        <AppText variant="caption" tone="muted">
          {location.city}, {location.region} {location.postalCode}
        </AppText>

        <View style={styles.statusRow}>
          <Icon name={open ? 'check-circle' : 'clock'} size={12} color={statusColors.fg} />
          <AppText variant="caption" color={statusColors.fg}>
            {open ? LOCATIONS.openLabel : LOCATIONS.closedLabel}
          </AppText>
          {open && location.closesAt ? (
            <AppText variant="caption" tone="muted">
              · {LOCATIONS.closesAt(location.closesAt)}
            </AppText>
          ) : null}
        </View>
      </Touchable>

      <Touchable
        onPress={onBook}
        pressScale={0.96}
        focusRadius={radius.md}
        haptic
        style={[styles.book, { backgroundColor: palette.brand }]}
        accessibilityRole="button"
        accessibilityLabel={`${LOCATIONS.book} at ${location.name}`}
      >
        <AppText variant="label" color={palette.inkInverse}>
          {LOCATIONS.book}
        </AppText>
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: space[4],
    gap: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[1],
  },
  name: {
    flex: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: space[2],
  },
  book: {
    alignSelf: 'flex-start',
    minHeight: minTouchTarget - 8,
    justifyContent: 'center',
    paddingHorizontal: space[5],
    borderRadius: radius.md,
    marginTop: space[3],
  },
});
