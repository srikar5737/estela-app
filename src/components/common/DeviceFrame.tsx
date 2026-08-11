import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { AppText } from '@/components/common/AppText';
import { COMMON } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

/** Widest phone this prototype targets — 430 × 932. */
const PHONE_WIDTH = 430;
/** Below this the browser window is phone-shaped, so the frame is dropped. */
const FRAME_BREAKPOINT = 900;

/**
 * On a desktop browser the app is presented inside a phone-shaped frame, so a
 * pitch on a laptop looks intentional rather than like a stretched mobile page.
 *
 * Native builds and narrow browser windows pass straight through — there is no
 * frame on a real device.
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const { palette } = useTheme();

  if (Platform.OS !== 'web' || width < FRAME_BREAKPOINT) {
    return <>{children}</>;
  }

  const frameHeight = Math.min(Math.max(height - space[10], 640), 940);

  return (
    <View style={[styles.page, { backgroundColor: '#E7EBF2' }]}>
      <View style={styles.chrome}>
        <BrandLogo variant="wordmark" size="lg" />
        <View style={[styles.chip, { borderColor: palette.borderStrong }]}>
          <AppText variant="overline" tone="muted">
            Prototype · {COMMON.demoData}
          </AppText>
        </View>
      </View>

      <View
        style={[
          styles.frame,
          {
            width: PHONE_WIDTH,
            height: frameHeight,
            borderColor: '#C4CCDA',
            backgroundColor: palette.canvas,
            shadowColor: '#000000',
          },
        ]}
      >
        <View style={styles.screen}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[6],
    paddingVertical: space[7],
  },
  chrome: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
  },
  chip: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    paddingHorizontal: space[3],
    paddingVertical: 5,
  },
  frame: {
    borderRadius: 46,
    borderWidth: 8,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 26 },
    shadowOpacity: 0.24,
    shadowRadius: 54,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
});
