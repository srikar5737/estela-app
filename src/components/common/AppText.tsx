import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { tabularNumbers, type, type TypeToken } from '@/theme/typography';

export type TextTone = 'primary' | 'secondary' | 'muted' | 'inverse' | 'brand' | 'accent';

export interface AppTextProps extends TextProps {
  variant?: TypeToken;
  tone?: TextTone;
  /** Overrides `tone` — for status colours, which come from the status ramps. */
  color?: string;
  /** Tabular figures. Use for any number a patient might compare against another. */
  numeric?: boolean;
  align?: TextStyle['textAlign'];
}

/**
 * All text goes through here, so the type ramp and the palette are applied in
 * one place rather than re-specified per screen.
 */
export function AppText({
  variant = 'body',
  tone = 'primary',
  color,
  numeric = false,
  align,
  style,
  ...rest
}: AppTextProps) {
  const { palette } = useTheme();

  const tones: Record<TextTone, string> = {
    primary: palette.ink,
    secondary: palette.inkSecondary,
    muted: palette.inkMuted,
    inverse: palette.inkInverse,
    brand: palette.brand,
    accent: palette.accent,
  };

  return (
    <Text
      style={[
        type[variant],
        { color: color ?? tones[tone] },
        numeric ? tabularNumbers : null,
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    />
  );
}
