import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SummaryRow } from '@/components/booking/SummaryRow';
import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { Badge } from '@/components/common/Badge';
import { PrimaryButton, SecondaryButton, TextButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { SelectSheet } from '@/components/common/SelectSheet';
import { EmptyState } from '@/components/common/States';
import { APPOINTMENTS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { findLocation } from '@/data/locations';
import { DEMO_TIME_SLOTS, findService } from '@/data/services';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { Appointment } from '@/types';
import { formatWeekdayDate } from '@/utils/date';

/**
 * Appointment management: view, reschedule, cancel.
 *
 * Cancelling asks first and then keeps the record visible as cancelled rather than
 * deleting it — a booking silently vanishing is alarming, and the history is
 * useful.
 */
export default function AppointmentsRoute() {
  const router = useRouter();
  const { appointments, cancelAppointment, rescheduleAppointment } = useAppointments();

  const upcoming = appointments.filter((item) => item.status === 'confirmed');
  const past = appointments.filter((item) => item.status !== 'confirmed');

  return (
    <ScreenContainer
      footer={
        <PrimaryButton
          label={APPOINTMENTS.bookAnother}
          icon="arrow-right"
          onPress={() => router.push(ROUTES.locations)}
        />
      }
    >
      <BrandHeader title={APPOINTMENTS.title} showBack hideNotifications />

      {appointments.length === 0 ? (
        <EmptyState
          icon="calendar"
          title={APPOINTMENTS.emptyTitle}
          body={APPOINTMENTS.emptyBody}
        />
      ) : null}

      {upcoming.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title={APPOINTMENTS.upcoming} />
          <View style={styles.list}>
            {upcoming.map((appointment, index) => (
              <FadeIn key={appointment.id} delay={index * 60}>
                <AppointmentCard
                  appointment={appointment}
                  onCancel={() => cancelAppointment(appointment.id)}
                  onReschedule={(time) =>
                    rescheduleAppointment(appointment.id, appointment.date, time)
                  }
                />
              </FadeIn>
            ))}
          </View>
        </View>
      ) : null}

      {past.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title={APPOINTMENTS.past} />
          <View style={styles.list}>
            {past.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </View>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

function AppointmentCard({
  appointment,
  onCancel,
  onReschedule,
}: {
  appointment: Appointment;
  onCancel?: () => void;
  onReschedule?: (time: string) => void;
}) {
  const { palette } = useTheme();
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const location = findLocation(appointment.locationId);
  const service = findService(appointment.serviceId);
  const active = appointment.status === 'confirmed';

  return (
    <Card padding={4}>
      <View style={styles.cardHeader}>
        <AppText variant="title3" style={styles.cardTitle} numberOfLines={2}>
          {formatWeekdayDate(appointment.date)} · {appointment.time}
        </AppText>
        {!active ? (
          <Badge
            label={
              appointment.status === 'cancelled' ? APPOINTMENTS.cancelled : APPOINTMENTS.completed
            }
            colors={palette.indeterminate}
            size="sm"
          />
        ) : null}
      </View>

      {location ? (
        <SummaryRow
          icon="map-pin"
          title={location.name}
          detail={`${location.addressLine1}, ${location.city}`}
        />
      ) : null}
      {service ? (
        <SummaryRow
          icon={service.icon}
          title={service.name}
          detail={`${appointment.durationMinutes} min`}
          last
        />
      ) : null}

      {active && onCancel && onReschedule ? (
        confirmingCancel ? (
          <View
            style={[
              styles.confirmBox,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
            accessibilityLiveRegion="polite"
          >
            <AppText variant="bodyStrong">{APPOINTMENTS.cancelConfirmTitle}</AppText>
            <AppText variant="caption" tone="muted">
              {APPOINTMENTS.cancelConfirmBody}
            </AppText>
            <View style={styles.confirmActions}>
              <SecondaryButton
                label={APPOINTMENTS.keepIt}
                block={false}
                onPress={() => setConfirmingCancel(false)}
              />
              <TextButton
                label={APPOINTMENTS.confirmCancel}
                onPress={() => {
                  setConfirmingCancel(false);
                  onCancel();
                }}
              />
            </View>
          </View>
        ) : (
          <View style={styles.actions}>
            <SelectSheet
              title={APPOINTMENTS.rescheduleTitle}
              accessibilityLabel={APPOINTMENTS.reschedule}
              value={appointment.time}
              onChange={onReschedule}
              options={DEMO_TIME_SLOTS.map((time) => ({ id: time, label: time }))}
            />
            <TextButton label={APPOINTMENTS.cancel} onPress={() => setConfirmingCancel(true)} />
          </View>
        )
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: space[6],
  },
  list: {
    gap: space[3],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[2],
  },
  cardTitle: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginTop: space[3],
  },
  confirmBox: {
    marginTop: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: space[1],
  },
  confirmActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginTop: space[3],
  },
});
