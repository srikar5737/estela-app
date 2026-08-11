import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

import { TulipMark } from './TulipMark';

export interface BrandMarkProps {
  size?: number;
  /** Shown instead of the tulip — used for the patient avatar. */
  initial?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * A round brand token: the tulip in a soft periwinkle tile, or a patient initial
 * in the same treatment. Used for avatars and compact chrome where the full
 * wordmark would be too wide.
 *
 * The glyph scales from the tile diameter rather than the type ramp, so it stays
 * optically centred at any avatar size.
 */
export function BrandMark({ size = 52, initial, style }: BrandMarkProps) {
  const { palette } = useTheme();
  const glyphSize = Math.round(size * 0.4);

  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: radius.pill, backgroundColor: palette.brandSoft },
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {initial ? (
        <Text
          style={{
            fontSize: glyphSize,
            lineHeight: Math.round(glyphSize * 1.15),
            color: palette.brand,
            fontFamily: fontFamily.semibold,
          }}
        >
          {initial.slice(0, 1).toUpperCase()}
        </Text>
      ) : (
        <TulipMark size={Math.round(size * 0.5)} color={palette.brand} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
