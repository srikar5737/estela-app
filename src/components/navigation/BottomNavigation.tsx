import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space, TAB_BAR_HEIGHT } from '@/theme/tokens';
import type { IconName } from '@/types';

/** The centre action is a raised circle, so it needs room above the bar. */
const CENTRE_SIZE = 54;
const CENTRE_LIFT = 18;

const TAB_ICONS: Record<string, IconName> = {
  home: 'home',
  history: 'bar-chart-2',
  insights: 'zap',
  profile: 'user',
};

const TAB_LABELS: Record<string, string> = {
  home: 'Home',
  history: 'History',
  test: 'Test',
  insights: 'Insights',
  profile: 'Profile',
};

/**
 * The five-item bottom bar from the founder's reference, with the Test action
 * raised into a navy circle carrying the tulip.
 *
 * Two things worth knowing:
 *
 *  · The raised button overhangs the bar, so the outer container is
 *    `pointerEvents="box-none"`. Without that, the transparent square around the
 *    circle would swallow taps and scroll gestures on the content behind it.
 *  · Active state is carried by an underline indicator and a heavier label as
 *    well as the navy tint, so it never depends on colour alone.
 */
export function BottomNavigation({ state, navigation }: BottomTabBarProps) {
  const { palette, elevation } = useTheme();
  const insets = useSafeAreaInsets();

  const go = (index: number, name: string) => {
    const isFocused = state.index === index;
    if (isFocused) return;
    navigation.navigate(name);
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View
        style={[
          styles.bar,
          elevation.high,
          {
            backgroundColor: palette.surface,
            borderTopColor: palette.border,
            height: TAB_BAR_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = TAB_LABELS[route.name] ?? route.name;

          if (route.name === 'test') {
            return (
              <View key={route.key} style={styles.centreSlot} pointerEvents="box-none">
                <Touchable
                  onPress={() => go(index, route.name)}
                  pressScale={0.93}
                  focusRadius={radius.pill}
                  haptic
                  style={[
                    styles.centreButton,
                    elevation.high,
                    {
                      backgroundColor: palette.brand,
                      borderColor: palette.surface,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel="Test"
                  accessibilityHint="Opens the testing process"
                >
                  <TulipMark size={30} color={palette.inkInverse} variant="solid" />
                </Touchable>
                <AppText
                  variant="label"
                  color={focused ? palette.brand : palette.inkMuted}
                  style={styles.centreLabel}
                >
                  {label}
                </AppText>
              </View>
            );
          }

          const icon = TAB_ICONS[route.name] ?? 'circle';

          return (
            <Touchable
              key={route.key}
              onPress={() => go(index, route.name)}
              pressScale={1}
              focusRadius={radius.sm}
              wrapperStyle={styles.tabWrapper}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
            >
              <Icon name={icon} size={21} color={focused ? palette.brand : palette.inkMuted} />
              <AppText
                variant="label"
                color={focused ? palette.brand : palette.inkMuted}
                style={styles.label}
              >
                {label}
              </AppText>
              {/* Second, non-colour signal for the active tab. */}
              <View
                style={[
                  styles.indicator,
                  { backgroundColor: focused ? palette.brand : 'transparent' },
                ]}
              />
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    // Leaves room for the raised circle without the container blocking anything.
    paddingTop: CENTRE_LIFT,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space[2],
  },
  tabWrapper: {
    flex: 1,
  },
  tab: {
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 3,
    paddingTop: 2,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
  },
  indicator: {
    width: 18,
    height: 2,
    borderRadius: radius.pill,
    marginTop: 3,
  },
  centreSlot: {
    flex: 1,
    alignItems: 'center',
  },
  centreButton: {
    width: CENTRE_SIZE,
    height: CENTRE_SIZE,
    borderRadius: radius.pill,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    // Lifts the circle above the bar's top edge.
    marginTop: -(CENTRE_LIFT + space[2]),
  },
  centreLabel: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 14,
  },
});
