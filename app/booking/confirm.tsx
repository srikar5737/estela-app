import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BookingIncomplete } from '@/components/booking/BookingIncomplete';
import { StepProgress } from '@/components/booking/StepProgress';
import { SummaryRow } from '@/components/booking/SummaryRow';
import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { PrimaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { BOOKING } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { space } from '@/theme/tokens';
import { formatWeekdayDate } from '@/utils/date';

/**
 * Step 4 of booking: review everything before committing.
 *
 * Reads straight from the draft, so what is shown here is exactly what was chosen
 * on the previous screens — there is no second copy of the selections to drift.
 */
export default function BookingConfirmRoute() {
  const router = useRouter();
  const { patient } = useDemoData();
  const { draft, draftLocation, draftService, confirmDraft } = useAppointments();

  if (!draftLocation || !draftService || !draft.date || !draft.time) {
    return <BookingIncomplete />;
  }

  const confirm = () => {
    const appointment = confirmDraft();
    if (appointment) router.replace(ROUTES.booking.confirmed);
  };

  return (
    <ScreenContainer
      footer={<PrimaryButton label={BOOKING.confirmAction} icon="check" onPress={confirm} />}
    >
      <BrandHeader title={BOOKING.title} showBack hideNotifications />

      <View style={styles.progress}>
        <StepProgress current={3} />
      </View>

      <FadeIn>
        <AppText variant="title2">{BOOKING.confirmTitle}</AppText>
        <AppText variant="body" tone="secondary" style={styles.subtitle}>
          {BOOKING.confirmSubtitle}
        </AppText>
      </FadeIn>

      <FadeIn delay={70}>
        <Card padding={4}>
          <SummaryRow
            icon="map-pin"
            title={draftLocation.name}
            detail={`${draftLocation.addressLine1}, ${draftLocation.city}, ${draftLocation.region} ${draftLocation.postalCode}`}
          />
          <SummaryRow
            icon="calendar"
            title={formatWeekdayDate(draft.date)}
            detail={draft.time}
          />
          <SummaryRow
            icon={draftService.icon}
            title={draftService.name}
            detail={BOOKING.minutes(draftService.durationMinutes)}
            value={`$${draftService.priceUsd}`}
          />
          <SummaryRow
            icon="user"
            title={`${patient.firstName} ${patient.lastName}`}
            detail={patient.email}
            last
          />
        </Card>

        <AppText variant="caption" tone="muted" style={styles.priceNote}>
          {BOOKING.priceNote}
        </AppText>
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: {
    marginTop: space[5],
    marginBottom: space[6],
  },
  subtitle: {
    marginTop: space[2],
    marginBottom: space[5],
  },
  priceNote: {
    marginTop: space[4],
  },
});
