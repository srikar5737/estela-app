import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DeviceFrame } from '@/components/common/DeviceFrame';
import { DemoStatePanel } from '@/components/dev/DemoStatePanel';
import { AppointmentProvider } from '@/hooks/AppointmentProvider';
import { DemoDataProvider } from '@/hooks/DemoDataProvider';
import { useAppFonts } from '@/hooks/useAppFonts';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

// Hold the native splash until Inter is ready, so the first frame the user sees
// is already typeset correctly rather than reflowing a moment later.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Already hidden, or unsupported on this platform. Nothing to recover from.
});

// Two known, unfixable-from-app-code library warts show up as console errors
// on web and would otherwise fire on nearly every screen:
//
// 1. `Animated.View` (every `Touchable` press wrapper, `FadeIn`, and the
//    pulse/progress animations) unconditionally injects `collapsable: false`
//    into its rendered props — see react-native-web's own
//    `Animated/useAnimatedProps.js` (`reduceAnimatedProps`), which sets it
//    regardless of `useNativeDriver`. React Native's `Pressable` does the
//    same with `accessible`. react-native-web forwards both straight onto
//    the DOM node instead of stripping them, and React DOM flags the
//    literal boolean as an invalid attribute.
// 2. `react-native-svg`'s web shim (`web/utils/prepare.js`) writes the
//    kebab-case SVG attribute `transform-origin` directly as a prop instead
//    of the camelCase `transformOrigin` React DOM expects, on every chart
//    that uses an origin-anchored transform (history/insights trend charts).
//
// Both are filtered at the `console.error` boundary rather than papered
// over with LogBox, which only hides RN's in-app overlay and does not stop
// the underlying console call the browser still sees.
const RNWEB_NOISE_ATTRIBUTES = new Set(['collapsable', 'accessible', 'transform-origin']);
const __origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const first = typeof args[0] === 'string' ? args[0] : '';
  // Both warnings are printf-style calls — `args[0]` still holds `%s`
  // placeholders, so the attribute name only appears in the later
  // substitution arguments, not inside the format string itself.
  const isKnownRNWebNoise =
    (first.includes('non-boolean attribute') || first.includes('Invalid DOM property')) &&
    args.some((a) => typeof a === 'string' && RNWEB_NOISE_ATTRIBUTES.has(a));
  if (isKnownRNWebNoise) return;
  return __origConsoleError(...(args as []));
};

export default function RootLayout() {
  const { ready } = useAppFonts();

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {
        // Same as above — safe to ignore.
      });
    }
  }, [ready]);

  // Hold one frame to avoid a flash of fallback type. `useAppFonts` guarantees
  // this resolves even if the font request never does, so a stalled webfont
  // can't leave a blank app behind.
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <DemoDataProvider>
            <AppointmentProvider>
              <DeviceFrame>
                <View style={styles.root}>
                  <RootNavigator />
                  <DemoStatePanel />
                </View>
              </DeviceFrame>
            </AppointmentProvider>
          </DemoDataProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { palette } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="(onboarding)" options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="result/[id]" />
      <Stack.Screen name="processing/[id]" />
      <Stack.Screen name="locations/index" />
      <Stack.Screen name="locations/[id]" />
      <Stack.Screen name="booking/service" />
      <Stack.Screen name="booking/schedule" />
      <Stack.Screen name="booking/confirm" />
      {/* Terminal step: no back gesture into the form it just completed. */}
      <Stack.Screen name="booking/confirmed" options={{ gestureEnabled: false }} />
      <Stack.Screen name="appointments/index" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="notifications" />
      <Stack.Screen
        name="clinician"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
