import { useState } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { Touchable } from './Touchable';

export interface SelectSheetOption<T extends string> {
  id: T;
  label: string;
  detail?: string;
}

export interface SelectSheetProps<T extends string> {
  /** Sheet heading. */
  title: string;
  options: SelectSheetOption<T>[];
  value: T;
  onChange: (next: T) => void;
  /** Accessible name for the trigger chip. */
  accessibilityLabel: string;
}

/**
 * A compact chip that opens a bottom sheet of options — used for the trend
 * measurement selector and for picking a new appointment time.
 *
 * A sheet rather than an inline row of pills: three measurements fit inline, but
 * eight time slots do not, and one control that behaves the same everywhere is
 * worth more than saving a tap.
 */
export function SelectSheet<T extends string>({
  title,
  options,
  value,
  onChange,
  accessibilityLabel,
}: SelectSheetProps<T>) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  const selected = options.find((option) => option.id === value);

  return (
    <>
      <Touchable
        onPress={() => setOpen(true)}
        pressScale={0.97}
        focusRadius={radius.pill}
        style={[styles.chip, { backgroundColor: palette.surface, borderColor: palette.border }]}
        accessibilityRole="button"
        accessibilityLabel={`${accessibilityLabel}. ${selected?.label ?? ''}`}
        accessibilityHint="Opens a list of options"
      >
        <AppText variant="label" tone="secondary">
          {selected?.label ?? title}
        </AppText>
        <Icon name="chevron-down" size={15} color={palette.inkMuted} />
      </Touchable>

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
            accessibilityLabel="Close"
          />

          <View
            style={[
              styles.sheet,
              {
                backgroundColor: palette.surface,
                paddingBottom: Math.max(insets.bottom, space[5]),
              },
            ]}
          >
            <View style={styles.header}>
              <AppText variant="title3" style={styles.headerTitle}>
                {title}
              </AppText>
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

            {options.map((option) => {
              const active = option.id === value;
              return (
                <Touchable
                  key={option.id}
                  onPress={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                  pressScale={1}
                  focusRadius={radius.md}
                  style={[
                    styles.option,
                    {
                      backgroundColor: active ? palette.brandSoft : 'transparent',
                      borderColor: active ? palette.brand : palette.border,
                    },
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={option.label}
                >
                  <Icon
                    name={active ? 'check-circle' : 'circle'}
                    size={18}
                    color={active ? palette.brand : palette.inkMuted}
                  />
                  <View style={styles.optionText}>
                    <AppText variant="bodyStrong">{option.label}</AppText>
                    {option.detail ? (
                      <AppText variant="caption" tone="muted">
                        {option.detail}
                      </AppText>
                    ) : null}
                  </View>
                </Touchable>
              );
            })}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1] + 2,
    minHeight: 34,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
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
    maxHeight: '80%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space[5],
    paddingTop: space[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[4],
  },
  headerTitle: {
    flex: 1,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: minTouchTarget,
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
