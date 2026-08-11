import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { COMMON } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { Touchable } from './Touchable';

export interface AppHeaderProps {
  /** Shows the wordmark instead of a title — for the dashboard. */
  brand?: boolean;
  title?: string;
  subtitle?: string;
  /** Adds a back affordance. Falls back to `router.back()`. */
  onBack?: () => void;
  showBack?: boolean;
  /** Trailing controls, e.g. the notification bell. */
  right?: ReactNode;
}

/**
 * One header for every screen. Titles truncate rather than wrap so a long test
 * name can't push the trailing controls off the edge.
 */
export function AppHeader({
  brand = false,
  title,
  subtitle,
  onBack,
  showBack = false,
  right,
}: AppHeaderProps) {
  const { palette } = useTheme();
  const router = useRouter();

  return (
    <View style={styles.header}>
      <View style={styles.leading}>
        {showBack ? (
          <Touchable
            onPress={onBack ?? (() => router.back())}
            pressScale={0.94}
            focusRadius={radius.pill}
            style={[styles.back, { backgroundColor: palette.surface, borderColor: palette.border }]}
            accessibilityRole="button"
            accessibilityLabel={COMMON.back}
          >
            <Icon name="arrow-left" size={19} color={palette.ink} />
          </Touchable>
        ) : null}

        {brand ? (
          <BrandLogo variant="wordmark" size="md" />
        ) : (
          <View style={styles.titles}>
            {title ? (
              <AppText variant="title2" numberOfLines={1}>
                {title}
              </AppText>
            ) : null}
            {subtitle ? (
              <AppText variant="caption" tone="muted" numberOfLines={2}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
        )}
      </View>

      {right ? <View style={styles.trailing}>{right}</View> : null}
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
  titles: {
    flex: 1,
    gap: 2,
  },
  back: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
});
