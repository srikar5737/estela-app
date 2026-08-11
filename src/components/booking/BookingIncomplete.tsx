import { useRouter } from 'expo-router';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { BOOKING } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';

/**
 * Shown when a booking step is reached without the selections it depends on —
 * a deep link straight to `/booking/schedule`, or a reload mid-flow, since the
 * draft is in memory only.
 *
 * A designed recovery rather than a crash or an empty form.
 */
export function BookingIncomplete() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <BrandHeader title={BOOKING.title} showBack hideNotifications />
      <EmptyState
        icon="map-pin"
        title={BOOKING.incompleteTitle}
        body={BOOKING.incompleteBody}
        actionLabel={BOOKING.findLocation}
        onAction={() => router.replace(ROUTES.locations)}
      />
    </ScreenContainer>
  );
}
