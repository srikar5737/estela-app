import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';
import { screenGutter, space, TAB_BAR_CLEARANCE } from '@/theme/tokens';

export interface ScreenContainerProps {
  children: ReactNode;
  /** Scrolling is the default; turn it off for screens that manage their own list. */
  scroll?: boolean;
  /** Horizontal page gutter. Off for full-bleed lists that pad their own rows. */
  gutter?: boolean;
  /** Extra bottom padding, e.g. to clear a floating tab bar. */
  bottomInset?: number;
  /**
   * Adds room for the custom bottom bar. Set on the five tab screens; leave off
   * for stack routes, which have no bar to clear.
   */
  clearsTabBar?: boolean;
  /** Pinned to the bottom of the screen, outside the scroll area. */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

/**
 * Every screen sits in one of these, which is what keeps safe areas, gutters and
 * the status bar from being re-solved (and re-broken) screen by screen.
 */
export function ScreenContainer({
  children,
  scroll = true,
  gutter = true,
  bottomInset = 0,
  clearsTabBar = false,
  footer,
  contentStyle,
  style,
}: ScreenContainerProps) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();

  const bottomPadding =
    bottomInset + space[6] + (clearsTabBar ? TAB_BAR_CLEARANCE + insets.bottom : 0);

  const content = (
    <View
      style={[
        gutter ? { paddingHorizontal: screenGutter } : null,
        { paddingBottom: bottomPadding },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: palette.canvas }, style]}>
      {/* One appearance, so the bar content is always dark on light. */}
      <StatusBar style="dark" />
      <View style={{ height: insets.top }} />

      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          // Lets a tap dismiss the keyboard without eating the first press.
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.scroll}>{content}</View>
      )}

      {footer ? (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: palette.canvas,
              borderTopColor: palette.border,
              paddingBottom: Math.max(insets.bottom, space[4]),
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  footer: {
    paddingHorizontal: screenGutter,
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
