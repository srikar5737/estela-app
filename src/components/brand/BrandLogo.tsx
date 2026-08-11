import { useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageLoadEventData,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { BRAND, type LogoSize, type LogoVariantName } from '@/theme/brand';
import { radius, space } from '@/theme/tokens';

export interface BrandLogoProps {
  variant?: LogoVariantName;
  size?: LogoSize;
  /**
   * Force the dark-surface treatment. Defaults to following the theme, which is
   * what almost every caller wants.
   */
  onDark?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The only component that touches a logo file.
 *
 * Three things make a future logo swap safe:
 *  · Layout starts from `fallbackAspectRatio` in `brand.ts` and then corrects
 *    itself to the artwork's real proportions once the image reports them, so a
 *    mark of any shape lays out correctly even if the config is slightly stale.
 *  · A maximum width from `brand.ts` caps how far a very wide mark can push,
 *    and `resizeMode="contain"` guarantees the artwork is never stretched.
 *  · Measurement goes through the `onLoad` event rather than
 *    `Image.resolveAssetSource`, which does not exist in react-native-web and
 *    would take the whole web build down with it.
 *
 * The current draft mark is dark navy ink, so on dark surfaces it is set on a
 * light plate rather than recoloured. That behaviour is config-driven — see
 * `BRAND.logoOnDarkTreatment`.
 */
export function BrandLogo({ variant = 'wordmark', size = 'md', onDark = false, style }: BrandLogoProps) {
  const config = BRAND.logo[variant];
  const [measuredRatio, setMeasuredRatio] = useState<number | null>(null);

  const dimensions = useMemo(() => {
    const height = config.heights[size];
    const aspectRatio = measuredRatio ?? config.fallbackAspectRatio;

    const naturalWidth = height * aspectRatio;
    // Respect the ceiling by shrinking proportionally, never by cropping.
    if (naturalWidth > config.maxWidth) {
      return { width: config.maxWidth, height: config.maxWidth / aspectRatio };
    }
    return { width: naturalWidth, height };
  }, [config, size, measuredRatio]);

  const handleLoad = (event: NativeSyntheticEvent<ImageLoadEventData>) => {
    const source = event.nativeEvent.source;
    if (source?.width && source.height) {
      setMeasuredRatio(source.width / source.height);
    }
  };

  // The wordmark is navy ink, so on a navy surface it is set on a light plate
  // rather than recoloured. Callers opt in with `onDark` — there is only one
  // appearance, so this is never inferred from the theme.
  const needsPlate = onDark;
  const platePadding = variant === 'monogram' ? space[2] : space[3];

  return (
    <View
      style={[
        needsPlate
          ? {
              backgroundColor: '#FFFFFF',
              borderRadius: radius.sm,
              paddingHorizontal: platePadding,
              paddingVertical: space[2],
            }
          : null,
        style,
      ]}
    >
      <Image
        source={config.source}
        style={[styles.image, dimensions]}
        resizeMode="contain"
        onLoad={handleLoad}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${BRAND.appName} logo`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    // Guards against a parent stretching the mark on either axis.
    alignSelf: 'flex-start',
  },
});
