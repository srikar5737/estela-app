import { Tabs } from 'expo-router/js-tabs';

import { BottomNavigation } from '@/components/navigation/BottomNavigation';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Five primary destinations with the Test action raised in the centre, matching
 * the founder's reference. The bar itself is fully custom — the platform tab bar
 * cannot render a button that overhangs its own top edge.
 *
 * Screen order here is the visual order in the bar, so `test` sits third.
 */
export default function TabsLayout() {
  const { palette } = useTheme();

  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: palette.canvas },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="test" options={{ title: 'Test' }} />
      <Tabs.Screen name="insights" options={{ title: 'Insights' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
