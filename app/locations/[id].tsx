import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { LOCATION_DETAILS, LOCATIONS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { findLocation } from '@/data/locations';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { IconName, LocationFeature } from '@/types';

const FEATURE_ICONS: Record<LocationFeature, IconName> = {
  walk_ins: 'users',
  appointments: 'calendar',
  same_day_results: 'zap',
  parking: 'square',
};

/**
 * Location details.
 *
 * The hero is drawn rather than photographed: a remote image is the single most
 * likely thing to fail mid-demo, and there is no licensed interior photograph in
 * this repository to ship instead.
 */
export default function LocationDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette } = useTheme();
  const { startBooking } = useAppointments();
  const [directionsShown, setDirectionsShown] = useState(false);

  const location = findLocation(id);

  if (!location) {
    return (
      <ScreenContainer>
        <BrandHeader title={LOCATION_DETAILS.title} showBack hideNotifications />
        <EmptyState
          icon="map-pin"
          title="Location not found"
          body="This location is no longer in the current demo data set."
          actionLabel="Find a location"
          onAction={() => router.replace(ROUTES.locations)}
        />
      </ScreenContainer>
    );
  }

  const open = location.status === 'open';
  const statusColors = open ? palette.within : palette.indeterminate;

  return (
    <ScreenContainer>
      <BrandHeader title={LOCATION_DETAILS.title} showBack hideNotifications />

      <FadeIn>
        <View style={[styles.hero, { borderColor: palette.border }]}>
          <ClinicIllustration />
        </View>
      </FadeIn>

      <FadeIn delay={60}>
        <View style={styles.headerRow}>
          <AppText variant="title2" style={styles.name}>
            {location.name}
          </AppText>
          <AppText variant="caption" tone="muted" numeric>
            {LOCATIONS.distance(location.distanceMiles)}
          </AppText>
        </View>

        <AppText variant="body" tone="secondary">
          {location.addressLine1}
        </AppText>
        <AppText variant="body" tone="secondary">
          {location.city}, {location.region} {location.postalCode}
        </AppText>

        <View style={styles.statusRow}>
          <Icon name={open ? 'check-circle' : 'clock'} size={14} color={statusColors.fg} />
          <AppText variant="label" color={statusColors.fg}>
            {open ? LOCATIONS.openLabel : LOCATIONS.closedLabel}
          </AppText>
          {open && location.closesAt ? (
            <AppText variant="caption" tone="muted">
              · {LOCATIONS.closesAt(location.closesAt)}
            </AppText>
          ) : null}
        </View>
      </FadeIn>

      <FadeIn delay={110} style={styles.features}>
        {location.features.map((feature) => {
          const copy = LOCATION_DETAILS.features[feature];
          return (
            <View key={feature} style={styles.feature}>
              <View style={[styles.featureIcon, { backgroundColor: palette.brandSoft }]}>
                <Icon name={FEATURE_ICONS[feature]} size={17} color={palette.brand} />
              </View>
              <AppText variant="caption" align="center" numberOfLines={1}>
                {copy.label}
              </AppText>
              <AppText variant="caption" tone="muted" align="center" numberOfLines={1}>
                {copy.detail}
              </AppText>
            </View>
          );
        })}
      </FadeIn>

      <FadeIn delay={160} style={styles.actions}>
        <PrimaryButton
          label={LOCATION_DETAILS.bookAppointment}
          onPress={() => {
            startBooking(location.id);
            router.push(ROUTES.booking.service);
          }}
        />
        <SecondaryButton
          label={LOCATION_DETAILS.getDirections}
          icon="navigation"
          onPress={() => setDirectionsShown(true)}
        />
        {directionsShown ? (
          <View
            style={[
              styles.directions,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
            accessibilityLiveRegion="polite"
          >
            <Icon name="info" size={15} color={palette.inkMuted} />
            <AppText variant="caption" tone="muted" style={styles.directionsText}>
              {LOCATION_DETAILS.directionsBody}
            </AppText>
          </View>
        ) : null}
      </FadeIn>

      <FadeIn delay={210} style={styles.section}>
        <AppText variant="title3" style={styles.sectionTitle}>
          {LOCATION_DETAILS.about}
        </AppText>
        <AppText variant="body" tone="secondary">
          {location.about}
        </AppText>
      </FadeIn>

      <FadeIn delay={250} style={styles.section}>
        <AppText variant="title3" style={styles.sectionTitle}>
          {LOCATION_DETAILS.hours}
        </AppText>
        <Card padding={4}>
          {Object.entries(location.hours).map(([day, hours], index, entries) => (
            <View
              key={day}
              style={[
                styles.hoursRow,
                index < entries.length - 1
                  ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border }
                  : null,
              ]}
            >
              <AppText variant="body" tone="secondary">
                {day}
              </AppText>
              <AppText variant="label" numeric>
                {hours}
              </AppText>
            </View>
          ))}
        </Card>
      </FadeIn>
    </ScreenContainer>
  );
}

/**
 * A drawn stand-in for a photograph of the centre: a reception desk under the
 * ESTELA mark. Ships with the app, so it cannot break during a demo.
 */
function ClinicIllustration() {
  const { palette } = useTheme();

  return (
    <View style={styles.illustration}>
      <Svg width="100%" height="100%" viewBox="0 0 320 170">
        <Rect x={0} y={0} width={320} height={170} fill="#EEF2F9" />
        {/* Back wall panels */}
        <Rect x={0} y={0} width={320} height={112} fill="#E4EAF5" />
        <Rect x={196} y={0} width={124} height={112} fill="#DCE4F2" />
        {/* Reception desk */}
        <Path d="M46 112 H274 a10 10 0 0 1 10 10 v24 H36 v-24 a10 10 0 0 1 10 -10 Z" fill="#FFFFFF" />
        <Rect x={36} y={146} width={248} height={24} fill="#E9EEF7" />
        {/* Pendant lights */}
        {[92, 160, 228].map((x) => (
          <Path key={x} d={`M${x} 0 v22 m-9 0 h18`} stroke="#C9D4E8" strokeWidth={2} />
        ))}
        {/* Plants */}
        <Circle cx={30} cy={104} r={13} fill="#D7E8DC" />
        <Circle cx={292} cy={104} r={13} fill="#D7E8DC" />
      </Svg>

      {/* The mark on the wall, using the real components. */}
      <View style={styles.signage}>
        <TulipMark size={22} color={palette.brand} />
        <AppText variant="overline" tone="brand" style={styles.signageText}>
          ESTELA
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 170,
    marginTop: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  illustration: {
    flex: 1,
  },
  signage: {
    position: 'absolute',
    top: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: space[1],
  },
  signageText: {
    letterSpacing: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space[3],
    marginTop: space[5],
    marginBottom: space[2],
  },
  name: {
    flex: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: space[3],
  },
  features: {
    flexDirection: 'row',
    marginTop: space[6],
    gap: space[2],
  },
  feature: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[2],
  },
  actions: {
    marginTop: space[6],
    gap: space[3],
  },
  directions: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  directionsText: {
    flex: 1,
  },
  section: {
    marginTop: space[6],
  },
  sectionTitle: {
    marginBottom: space[3],
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[4],
    paddingVertical: space[3],
    minHeight: 44,
  },
});
