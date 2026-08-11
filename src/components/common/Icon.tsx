import Feather from '@expo/vector-icons/Feather';
import type { ColorValue, StyleProp, TextStyle } from 'react-native';

import type { IconName } from '@/types';

export interface IconProps {
  name: IconName;
  size?: number;
  /**
   * `ColorValue` rather than `string` so navigator callbacks — which hand back
   * platform colour objects — can pass their tint straight through.
   */
  color: ColorValue;
  style?: StyleProp<TextStyle>;
}

/**
 * The app's only icon component. Every glyph comes from Feather, so stroke
 * weight and corner treatment stay consistent — swapping sets is a change here
 * and in `types/icon.ts`, nowhere else.
 *
 * Icons are always paired with a text label, so they are hidden from screen
 * readers to avoid announcing the same thing twice.
 */
export function Icon({ name, size = 18, color, style }: IconProps) {
  return (
    <Feather
      name={name}
      size={size}
      color={color}
      style={style}
      // Icons are chrome: scaling them with body text breaks alignment without
      // improving legibility, since the label beside them still scales.
      allowFontScaling={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
