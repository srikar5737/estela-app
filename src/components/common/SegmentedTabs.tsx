import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';

import { AppText } from './AppText';
import { Touchable } from './Touchable';

export interface SegmentedTabsOption<T extends string> {
  id: T;
  label: string;
}

export interface SegmentedTabsProps<T extends string> {
  options: SegmentedTabsOption<T>[];
  value: T;
  onChange: (next: T) => void;
  /** `underline` for page-level tabs, `pill` for filters inside a section. */
  variant?: 'underline' | 'pill';
}

/**
 * Top-level tab switcher. Selection is carried by weight and an underline (or a
 * filled pill), never by colour on its own.
 */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  variant = 'underline',
}: SegmentedTabsProps<T>) {
  const { palette } = useTheme();
  const pill = variant === 'pill';

  return (
    <View
      style={[styles.row, pill ? styles.pillRow : { borderBottomColor: palette.border }]}
      accessibilityRole="tablist"
    >
      {options.map((option) => {
        const active = option.id === value;

        return (
          <Touchable
            key={option.id}
            onPress={() => onChange(option.id)}
            pressScale={pill ? 0.97 : 1}
            focusRadius={pill ? radius.pill : radius.sm}
            wrapperStyle={styles.itemWrapper}
            style={[
              styles.item,
              pill
                ? {
                    backgroundColor: active ? palette.brand : palette.surface,
                    borderColor: active ? palette.brand : palette.border,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderRadius: radius.pill,
                  }
                : null,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={option.label}
          >
            <AppText
              variant={active ? 'bodyStrong' : 'body'}
              color={
                pill
                  ? active
                    ? palette.inkInverse
                    : palette.inkSecondary
                  : active
                    ? palette.brand
                    : palette.inkMuted
              }
              align="center"
            >
              {option.label}
            </AppText>

            {!pill ? (
              <View
                style={[
                  styles.underline,
                  { backgroundColor: active ? palette.brand : 'transparent' },
                ]}
              />
            ) : null}
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pillRow: {
    borderBottomWidth: 0,
    gap: space[2],
  },
  itemWrapper: {
    flex: 1,
  },
  item: {
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[3],
    gap: space[2],
  },
  underline: {
    height: 2,
    alignSelf: 'stretch',
    borderRadius: radius.pill,
  },
});
