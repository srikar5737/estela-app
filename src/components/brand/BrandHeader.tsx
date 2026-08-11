import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { ROUTES } from '@/constants/routes';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';

import { BrandLogo } from './BrandLogo';
import { TulipMark } from './TulipMark';

export interface BrandHeaderProps {
  /** Screen title shown instead of the wordmark on deeper screens. */
  title?: string;
  /** Adds a back affordance. */
  showBack?: boolean;
  onBack?: () => void;
  /** Hides the notification bell — for screens that own their trailing action. */
  hideNotifications?: boolean;
  /** Trailing control that replaces the bell. */
  right?: React.ReactNode;
}

/**
 * The persistent ESTELA lockup — the sketch's "once launched, the logo will
 * remain on the top". The tulip that blooms during launch settles here.
 *
 * Deeper screens pass a `title` and get the same chrome with the wordmark
 * swapped out, so the header never has two competing identities.
 */
export function BrandHeader({
  title,
  showBack = false,
  onBack,
  hideNotifications = false,
  right,
}: BrandHeaderProps) {
  const { palette } = useTheme();
  const router = useRouter();
  const { unreadCount } = useDemoData();

  return (
    <View style={styles.header}>
      <View style={styles.leading}>
        {showBack ? (
          <Touchable
            onPress={onBack ?? (() => router.back())}
            pressScale={0.94}
            focusRadius={radius.pill}
            style={[styles.circle, { backgroundColor: palette.surface, borderColor: palette.border }]}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Icon name="chevron-left" size={20} color={palette.ink} />
          </Touchable>
        ) : null}

        {title ? (
          <View style={styles.titleRow}>
            <TulipMark size={22} color={palette.brand} />
            <AppText variant="title3" numberOfLines={1} style={styles.title}>
              {title}
            </AppText>
          </View>
        ) : (
          <View style={styles.lockup}>
            <TulipMark size={26} color={palette.brand} />
            <BrandLogo variant="wordmark" size="md" />
          </View>
        )}
      </View>

      {right ??
        (hideNotifications ? null : (
          <Touchable
            onPress={() => router.push(ROUTES.notifications)}
            pressScale={0.94}
            focusRadius={radius.pill}
            style={styles.bell}
            accessibilityRole="button"
            accessibilityLabel={
              unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
            }
          >
            <Icon name="bell" size={21} color={palette.ink} />
            {unreadCount > 0 ? (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: palette.error.fg, borderColor: palette.canvas },
                ]}
              />
            ) : null}
          </Touchable>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    minHeight: minTouchTarget + space[2],
    paddingTop: space[2],
  },
  leading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  title: {
    flex: 1,
  },
  circle: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bell: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
});
