import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BookingIncomplete } from '@/components/booking/BookingIncomplete';
import { SummaryRow } from '@/components/booking/SummaryRow';
import { BrandHeader } from '@/components/brand/BrandHeader';
import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { BOOKING } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { findLocation } from '@/data/locations';
import { findService } from '@/data/services';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { formatWeekdayDate } from '@/utils/date';

/**
 * Booking confirmed.
 *
 * Two deliberate departures from the reference:
 *  · No confetti. The brief rules it out, so the celebration is a soft radial
 *    glow behind the mark instead — still a moment, without the party.
 *  · "Add to Calendar" states that calendar integration is not implemented rather
 *    than pretending an event was created.
 */
export default function BookingConfirmedRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { lastConfirmed, clearDraft } = useAppointments();
  const [calendarShown, setCalendarShown] = useState(false);

  if (!lastConfirmed) return <BookingIncomplete />;

  const location = findLocation(lastConfirmed.locationId);
  const service = findService(lastConfirmed.serviceId);

  const done = (href: string) => {
    clearDraft();
    router.replace(href);
  };

  return (
    <ScreenContainer
      footer={
        <View style={styles.footer}>
          <PrimaryButton
            label={BOOKING.addToCalendar}
            icon="calendar"
            onPress={() => setCalendarShown(true)}
          />
          <SecondaryButton
            label={BOOKING.manageAppointment}
            onPress={() => done(ROUTES.appointments)}
          />
        </View>
      }
    >
      <BrandHeader
        title=""
        showBack
        onBack={() => done(ROUTES.home)}
        hideNotifications
      />

      <FadeIn>
        <View style={styles.hero}>
          <LinearGradient
            colors={['rgba(230, 247, 241, 0.95)', 'rgba(245, 247, 250, 0)']}
            start={{ x: 0.5, y: 0.1 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.glow}
            pointerEvents="none"
          />

          <View style={[styles.markTile, { backgroundColor: palette.within.bg }]}>
            <TulipMark size={44} color={palette.brand} />
            <View style={[styles.checkBadge, { backgroundColor: palette.within.fg, borderColor: palette.canvas }]}>
              <Icon name="check" size={13} color={palette.inkInverse} />
            </View>
          </View>

          <AppText variant="title1" align="center" style={styles.title}>
            {BOOKING.confirmedTitle}
          </AppText>
          <AppText variant="body" tone="secondary" align="center">
            {BOOKING.confirmedSubtitle}
          </AppText>
        </View>
      </FadeIn>

      <FadeIn delay={90}>
        <Card padding={4}>
          {location ? (
            <SummaryRow
              icon="map-pin"
              title={location.name}
              detail={`${location.addressLine1}, ${location.city}, ${location.region} ${location.postalCode}`}
            />
          ) : null}
          <SummaryRow
            icon="calendar"
            title={formatWeekdayDate(lastConfirmed.date)}
            detail={lastConfirmed.time}
          />
          {service ? (
            <SummaryRow
              icon={service.icon}
              title={service.name}
              detail={BOOKING.minutes(lastConfirmed.durationMinutes)}
              last
            />
          ) : null}
        </Card>
      </FadeIn>

      {calendarShown ? (
        <FadeIn style={styles.notice}>
          <View
            style={[
              styles.noticeBox,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
            accessibilityLiveRegion="polite"
          >
            <Icon name="info" size={15} color={palette.inkMuted} />
            <View style={styles.noticeText}>
              <AppText variant="label" tone="secondary">
                {BOOKING.calendarTitle}
              </AppText>
              <AppText variant="caption" tone="muted">
                {BOOKING.calendarBody}
              </AppText>
            </View>
          </View>
        </FadeIn>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: space[6],
    paddingBottom: space[7],
  },
  // Stays inside the hero: a negative top offset here would paint over the
  // header above it and wash out the wordmark.
  glow: {
    position: 'absolute',
    top: 0,
    right: -80,
    left: -80,
    height: 240,
  },
  markTile: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[5],
  },
  checkBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginBottom: space[2],
  },
  notice: {
    marginTop: space[5],
  },
  noticeBox: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  noticeText: {
    flex: 1,
    gap: space[1],
  },
  footer: {
    gap: space[3],
  },
});
