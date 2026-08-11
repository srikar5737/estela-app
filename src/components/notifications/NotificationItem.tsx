import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';
import type { AppNotification, IconName, NotificationKind } from '@/types';
import { formatRelative } from '@/utils/date';

const KIND_ICON: Record<NotificationKind, IconName> = {
  result_ready: 'file-text',
  result_reviewed: 'user-check',
  note_added: 'message-square',
  reminder: 'clock',
};

export interface NotificationItemProps {
  notification: AppNotification;
  onPress: () => void;
  last?: boolean;
}

/**
 * A notification row. Unread is carried by a dot, a filled icon tile and heavier
 * title weight together — not by a background tint alone, which is easy to miss.
 */
export function NotificationItem({ notification, onPress, last = false }: NotificationItemProps) {
  const { palette } = useTheme();
  const unread = !notification.read;

  return (
    <Touchable
      onPress={onPress}
      pressScale={1}
      focusRadius={radius.md}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? 'Unread. ' : ''}${notification.title}. ${notification.body} ${formatRelative(notification.at)}.`}
    >
      <View
        style={[
          styles.row,
          !last ? { borderBottomWidth: StyleSheet.hairlineWidth } : null,
          { borderBottomColor: palette.border },
        ]}
      >
        <View
          style={[
            styles.tile,
            {
              backgroundColor: unread ? palette.accentSoft : palette.surfaceMuted,
              borderColor: unread ? palette.accent : palette.border,
            },
          ]}
        >
          <Icon
            name={KIND_ICON[notification.kind]}
            size={16}
            color={unread ? palette.accent : palette.inkMuted}
          />
        </View>

        <View style={styles.text}>
          <View style={styles.titleRow}>
            <AppText variant={unread ? 'bodyStrong' : 'body'} style={styles.title} numberOfLines={2}>
              {notification.title}
            </AppText>
            {unread ? <View style={[styles.dot, { backgroundColor: palette.accent }]} /> : null}
          </View>

          <AppText variant="caption" tone="muted" numberOfLines={3}>
            {notification.body}
          </AppText>
          <AppText variant="caption" tone="muted" style={styles.time}>
            {formatRelative(notification.at)}
          </AppText>
        </View>
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space[3],
    minHeight: minTouchTarget + space[3],
    paddingVertical: space[4],
  },
  tile: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  title: {
    flex: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  time: {
    marginTop: 2,
  },
});
