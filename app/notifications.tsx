import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { TextButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { NOTIFICATIONS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useResults } from '@/hooks/useResults';
import { space } from '@/theme/tokens';

/**
 * Notifications. Tapping one marks it read and opens whatever it refers to —
 * a processing sample goes to the progress screen, everything else to the result.
 */
export default function NotificationsRoute() {
  const router = useRouter();
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } =
    useDemoData();
  const { all } = useResults();

  const open = (id: string, resultId?: string) => {
    markNotificationRead(id);
    if (!resultId) return;

    const target = all.find((result) => result.id === resultId);
    if (!target) return;

    router.push(
      target.reviewStatus === 'processing'
        ? ROUTES.processing(target.id)
        : ROUTES.result(target.id),
    );
  };

  return (
    <ScreenContainer>
      <BrandHeader
        title={NOTIFICATIONS.title}
        showBack
        right={
          unreadCount > 0 ? (
            <TextButton label={NOTIFICATIONS.markAllRead} onPress={markAllNotificationsRead} />
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon="bell-off"
          title={NOTIFICATIONS.emptyTitle}
          body={NOTIFICATIONS.emptyBody}
        />
      ) : (
        <FadeIn style={styles.list}>
          <Card padding={4}>
            {notifications.map((notification, index) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                last={index === notifications.length - 1}
                onPress={() => open(notification.id, notification.resultId)}
              />
            ))}
          </Card>
        </FadeIn>
      )}

      <View style={styles.spacer} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: space[6],
  },
  spacer: {
    height: space[6],
  },
});
