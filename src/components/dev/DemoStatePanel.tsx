import { useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { DEMO_SCENARIOS } from '@/data/scenarios';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space, TAB_BAR_HEIGHT } from '@/theme/tokens';

/**
 * Development-only control for switching the app between its mock states, so a
 * demo can jump straight to "awaiting review" or "below reference range" without
 * editing data.
 *
 * Guarded by `__DEV__`: this renders nothing at all in a production build, and
 * never appears in the patient-facing UI.
 */
export function DemoStatePanel() {
  const [open, setOpen] = useState(false);
  const { scenarioId, setScenario } = useDemoData();
  const { palette, elevation } = useTheme();
  const insets = useSafeAreaInsets();

  if (!__DEV__) return null;

  return (
    <>
      {/* Positioning sits on the wrapper: `Touchable`'s own style lands on the
          pressable inside its animated wrapper, so absolute offsets passed there
          would be measured against the wrapper rather than the screen. */}
      <View
        style={[
          styles.trigger,
          {
            // Clears the bottom bar and its raised centre button.
            bottom: insets.bottom + TAB_BAR_HEIGHT + space[6],
            right: space[4],
          },
        ]}
      >
        <Touchable
          onPress={() => setOpen(true)}
          pressScale={0.92}
          focusRadius={radius.pill}
          style={[styles.triggerButton, elevation.high, { backgroundColor: palette.surfaceInverse }]}
          accessibilityRole="button"
          accessibilityLabel="Open demo state selector"
        >
          <Icon name="sliders" size={18} color={palette.canvas} />
        </Touchable>
      </View>

      <Modal
        visible={open}
        transparent
        animationType={Platform.OS === 'web' ? 'fade' : 'slide'}
        onRequestClose={() => setOpen(false)}
      >
        <View style={[styles.scrim, { backgroundColor: palette.scrim }]}>
          <Touchable
            style={styles.scrimFill}
            pressScale={1}
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close demo state selector"
          />

          <View
            style={[
              styles.sheet,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                paddingBottom: Math.max(insets.bottom, space[5]),
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <View style={styles.sheetTitle}>
                <AppText variant="title3">Demo state</AppText>
                <AppText variant="caption" tone="muted">
                  Development only · not in the patient build
                </AppText>
              </View>
              <Touchable
                onPress={() => setOpen(false)}
                pressScale={0.92}
                focusRadius={radius.pill}
                style={[styles.close, { backgroundColor: palette.surfaceMuted }]}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Icon name="x" size={18} color={palette.ink} />
              </Touchable>
            </View>

            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
              {DEMO_SCENARIOS.map((scenario) => {
                const active = scenario.id === scenarioId;
                return (
                  <Touchable
                    key={scenario.id}
                    onPress={() => {
                      setScenario(scenario.id);
                      setOpen(false);
                    }}
                    pressScale={1}
                    focusRadius={radius.md}
                    style={[
                      styles.option,
                      {
                        backgroundColor: active ? palette.accentSoft : 'transparent',
                        borderColor: active ? palette.accent : palette.border,
                      },
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={scenario.label}
                  >
                    <Icon
                      name={active ? 'check-circle' : 'circle'}
                      size={17}
                      color={active ? palette.accent : palette.inkMuted}
                    />
                    <View style={styles.optionText}>
                      <AppText variant="bodyStrong">{scenario.label}</AppText>
                      <AppText variant="caption" tone="muted">
                        {scenario.description}
                      </AppText>
                    </View>
                  </Touchable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    position: 'absolute',
  },
  triggerButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrimFill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    maxHeight: '82%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space[5],
    paddingTop: space[5],
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[4],
  },
  sheetTitle: {
    flex: 1,
    gap: 2,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flexGrow: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: space[2],
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
});
