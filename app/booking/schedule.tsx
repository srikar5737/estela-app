import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BookingIncomplete } from '@/components/booking/BookingIncomplete';
import { StepProgress } from '@/components/booking/StepProgress';
import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { PrimaryButton } from '@/components/common/Button';
import { FadeIn } from '@/components/common/FadeIn';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { Touchable } from '@/components/common/Touchable';
import { BOOKING } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_AVAILABLE_DAYS, DEMO_TIME_SLOTS } from '@/data/services';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';

/**
 * Step 3 of booking: date and time.
 *
 * One day in the strip is deliberately unavailable and rendered disabled rather
 * than hidden — a gap in a row of dates is confusing, whereas a struck-through day
 * explains itself.
 */
export default function BookingScheduleRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { draft, draftLocation, setSlot } = useAppointments();

  if (!draftLocation || !draft.serviceId) return <BookingIncomplete />;

  const selectDay = (date: string) => setSlot(date, draft.time ?? '');
  const selectTime = (time: string) =>
    setSlot(draft.date ?? DEMO_AVAILABLE_DAYS[0]?.date ?? '', time);

  const ready = Boolean(draft.date && draft.time);

  return (
    <ScreenContainer
      footer={
        <PrimaryButton
          label={BOOKING.continue}
          disabled={!ready}
          onPress={() => router.push(ROUTES.booking.confirm)}
        />
      }
    >
      <BrandHeader title={BOOKING.title} showBack hideNotifications />

      <View style={styles.progress}>
        <StepProgress current={2} />
      </View>

      <FadeIn>
        <AppText variant="title3" style={styles.sectionTitle}>
          {BOOKING.selectDate}
        </AppText>

        <View style={styles.days}>
          {DEMO_AVAILABLE_DAYS.map((day) => {
            const selected = day.date === draft.date;
            const disabled = Boolean(day.soldOut);

            return (
              <Touchable
                key={day.date}
                onPress={() => selectDay(day.date)}
                disabled={disabled}
                pressScale={0.95}
                focusRadius={radius.md}
                wrapperStyle={styles.dayWrapper}
                style={[
                  styles.day,
                  {
                    backgroundColor: selected ? palette.brand : palette.surface,
                    borderColor: selected ? palette.brand : palette.border,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled }}
                accessibilityLabel={`${day.weekday} ${day.dayOfMonth}${
                  disabled ? `, ${BOOKING.soldOut}` : ''
                }`}
              >
                <AppText
                  variant="caption"
                  color={selected ? 'rgba(255,255,255,0.75)' : palette.inkMuted}
                  align="center"
                  style={styles.dayWeekday}
                >
                  {day.weekday}
                </AppText>
                <AppText
                  variant="bodyStrong"
                  color={selected ? palette.inkInverse : palette.ink}
                  align="center"
                  numeric
                >
                  {day.dayOfMonth}
                </AppText>
                {disabled ? (
                  <View style={[styles.strike, { backgroundColor: palette.inkMuted }]} />
                ) : null}
              </Touchable>
            );
          })}
        </View>
      </FadeIn>

      <FadeIn delay={70}>
        <AppText variant="title3" style={styles.sectionTitle}>
          {BOOKING.availableTimes}
        </AppText>

        <View style={styles.times}>
          {DEMO_TIME_SLOTS.map((time) => {
            const selected = time === draft.time;

            return (
              <Touchable
                key={time}
                onPress={() => selectTime(time)}
                pressScale={0.97}
                focusRadius={radius.md}
                wrapperStyle={styles.timeWrapper}
                style={[
                  styles.time,
                  {
                    backgroundColor: selected ? palette.brand : palette.surface,
                    borderColor: selected ? palette.brand : palette.border,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={time}
              >
                <AppText
                  variant="label"
                  color={selected ? palette.inkInverse : palette.ink}
                  align="center"
                  numeric
                >
                  {time}
                </AppText>
              </Touchable>
            );
          })}
        </View>
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: {
    marginTop: space[5],
    marginBottom: space[6],
  },
  sectionTitle: {
    marginBottom: space[3],
  },
  days: {
    flexDirection: 'row',
    gap: space[1] + 2,
    marginBottom: space[6],
  },
  dayWrapper: {
    flex: 1,
  },
  day: {
    minHeight: 58,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingVertical: space[2],
  },
  dayWeekday: {
    fontSize: 10,
  },
  strike: {
    position: 'absolute',
    left: 6,
    right: 6,
    height: 1,
    opacity: 0.7,
  },
  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  timeWrapper: {
    // Two per row with the gap accounted for, so long labels never clip.
    width: '48%',
  },
  time: {
    minHeight: minTouchTarget,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
