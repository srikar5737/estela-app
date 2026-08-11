import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';
import { type } from '@/theme/typography';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Shown below the field, and announced. Also drives the error styling. */
  error?: string;
  /** Quiet helper text, shown when there is no error. */
  hint?: string;
  multiline?: boolean;
}

/**
 * A labelled input with real focus and error states — an unstyled system input
 * would undercut everything else on the screen.
 */
export function TextField({ label, error, hint, multiline, ...rest }: TextFieldProps) {
  const { palette } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error ? palette.error.fg : focused ? palette.accent : palette.border;

  return (
    <View style={styles.field}>
      <AppText variant="label" tone="secondary">
        {label}
      </AppText>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: palette.surface,
            borderColor,
            borderWidth: focused || error ? 1.5 : StyleSheet.hairlineWidth,
            minHeight: multiline ? 96 : minTouchTarget + 4,
            // The wrapper is a column, so `alignItems` is the horizontal axis —
            // it has to stretch, or the input shrinks to its content and the
            // text ends up centred in the field.
            justifyContent: multiline ? 'flex-start' : 'center',
          },
        ]}
      >
        <TextInput
          style={[
            type.body,
            styles.input,
            { color: palette.ink },
            multiline ? styles.multiline : null,
          ]}
          placeholderTextColor={palette.inkMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={label}
          {...rest}
        />
      </View>

      {error ? (
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={13} color={palette.error.fg} />
          <AppText variant="caption" color={palette.error.fg}>
            {error}
          </AppText>
        </View>
      ) : hint ? (
        <AppText variant="caption" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: space[2],
  },
  inputWrapper: {
    borderRadius: radius.lg,
    paddingHorizontal: space[4],
    alignItems: 'stretch',
  },
  input: {
    flex: 1,
    paddingVertical: space[3],
    // Suppresses the browser's own focus outline on web — the wrapper below
    // draws the focus treatment instead, so two rings never stack.
    outlineWidth: 0,
  },
  multiline: {
    minHeight: 88,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1] + 2,
  },
});
