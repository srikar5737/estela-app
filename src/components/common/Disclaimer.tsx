import { StyleSheet, View } from 'react-native';

import { MEDICAL } from '@/constants/copy';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface DisclaimerProps {
  /** Overrides the standard line. Keep it short. */
  text?: string;
  /** `inline` for a quiet footnote, `boxed` for the result detail screen. */
  variant?: 'inline' | 'boxed';
}

/**
 * The medical disclaimer.
 *
 * Present on every screen that shows a measurement, but deliberately quiet:
 * a warning that shouts gets tuned out, and there is nothing alarming to say.
 */
export function Disclaimer({ text = MEDICAL.disclaimer, variant = 'inline' }: DisclaimerProps) {
  const { palette } = useTheme();

  if (variant === 'inline') {
    return (
      <AppText variant="caption" tone="muted" style={styles.inline}>
        {text}
      </AppText>
    );
  }

  return (
    <View
      style={[
        styles.boxed,
        { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
      ]}
    >
      <Icon name="info" size={15} color={palette.inkMuted} />
      <View style={styles.boxedText}>
        <AppText variant="label" tone="secondary">
          {MEDICAL.importantNoteTitle}
        </AppText>
        <AppText variant="caption" tone="muted">
          {text}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inline: {
    lineHeight: 18,
  },
  boxed: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  boxedText: {
    flex: 1,
    gap: space[1],
  },
});
