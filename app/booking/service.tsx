import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BookingIncomplete } from '@/components/booking/BookingIncomplete';
import { StepProgress } from '@/components/booking/StepProgress';
import { BrandHeader } from '@/components/brand/BrandHeader';
import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { PrimaryButton, TextButton } from '@/components/common/Button';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { Touchable } from '@/components/common/Touchable';
import { BOOKING, LOCATIONS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_SERVICES } from '@/data/services';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

/**
 * Step 1–2 of booking: confirm the location and pick a service.
 *
 * The location was chosen on the previous screen, so it is shown rather than
 * re-asked — with a Change link back to the list, which is what the reference does
 * and what anyone who picked the wrong one will look for.
 */
export default function BookingServiceRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { draft, draftLocation, setService } = useAppointments();

  if (!draftLocation) return <BookingIncomplete />;

  return (
    <ScreenContainer
      footer={
        <PrimaryButton
          label={BOOKING.continue}
          disabled={!draft.serviceId}
          onPress={() => router.push(ROUTES.booking.schedule)}
        />
      }
    >
      <BrandHeader title={BOOKING.title} showBack hideNotifications />

      <View style={styles.progress}>
        <StepProgress current={1} />
      </View>

      <FadeIn>
        <View
          style={[
            styles.location,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.locationIcon, { backgroundColor: palette.brandSoft }]}>
            <TulipMark size={20} color={palette.brand} />
          </View>
          <View style={styles.locationText}>
            <AppText variant="bodyStrong" numberOfLines={2}>
              {draftLocation.name}
            </AppText>
            <AppText variant="caption" tone="muted">
              {draftLocation.addressLine1}
            </AppText>
            <AppText variant="caption" tone="muted" numeric>
              {LOCATIONS.distance(draftLocation.distanceMiles)}
            </AppText>
          </View>
          <TextButton label={BOOKING.change} onPress={() => router.replace(ROUTES.locations)} />
        </View>
      </FadeIn>

      <AppText variant="title3" style={styles.sectionTitle}>
        {BOOKING.selectService}
      </AppText>

      <View style={styles.services}>
        {DEMO_SERVICES.map((service, index) => {
          const selected = service.id === draft.serviceId;

          return (
            <FadeIn key={service.id} delay={index * 50}>
              <Touchable
                onPress={() => setService(service.id)}
                pressScale={0.99}
                focusRadius={radius.lg}
                style={[
                  styles.service,
                  {
                    backgroundColor: selected ? palette.brandSoft : palette.surface,
                    borderColor: selected ? palette.brand : palette.border,
                    borderWidth: selected ? 1.5 : StyleSheet.hairlineWidth,
                  },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${service.name}. ${service.description} ${BOOKING.minutes(
                  service.durationMinutes,
                )}. ${service.priceUsd} dollars, demonstration price.`}
              >
                <Icon
                  name={selected ? 'check-circle' : 'circle'}
                  size={20}
                  color={selected ? palette.brand : palette.inkMuted}
                />

                <View style={styles.serviceText}>
                  <AppText variant="bodyStrong">{service.name}</AppText>
                  <AppText variant="caption" tone="muted">
                    {service.description}
                  </AppText>
                </View>

                <View style={styles.serviceMeta}>
                  <AppText variant="caption" tone="muted" numeric>
                    {BOOKING.minutes(service.durationMinutes)}
                  </AppText>
                  <AppText variant="bodyStrong" numeric>
                    ${service.priceUsd}
                  </AppText>
                </View>
              </Touchable>
            </FadeIn>
          );
        })}
      </View>

      <AppText variant="caption" tone="muted" style={styles.priceNote}>
        {BOOKING.priceNote}
      </AppText>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: {
    marginTop: space[5],
    marginBottom: space[6],
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationText: {
    flex: 1,
    gap: 1,
  },
  sectionTitle: {
    marginTop: space[6],
    marginBottom: space[3],
  },
  services: {
    gap: space[3],
  },
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
  },
  serviceText: {
    flex: 1,
    gap: 2,
  },
  serviceMeta: {
    alignItems: 'flex-end',
    gap: 2,
  },
  priceNote: {
    marginTop: space[4],
  },
});
