import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export interface CardProps {
  children: React.ReactNode;
  /** `flat` for grouped rows, `raised` for the focal card on a screen. */
  emphasis?: 'flat' | 'raised';
  padding?: keyof typeof space;
  style?: StyleProp<ViewStyle>;
}

/**
 * The app's surface. One border treatment, two elevation levels — restraint is
 * what keeps a screen of cards from reading as a dashboard.
 */
export function Card({ children, emphasis = 'flat', padding = 5, style }: CardProps) {
  const { palette, elevation } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          padding: space[padding],
        },
        emphasis === 'raised' ? elevation.high : elevation.low,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
