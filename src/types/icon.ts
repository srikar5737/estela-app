import Feather from '@expo/vector-icons/Feather';

/**
 * Every icon in the app comes from Feather and nowhere else — one stroke weight,
 * one corner treatment, no mixed metaphors. Typing the name against the glyph
 * map means a typo is a compile error rather than an invisible blank square.
 *
 * To change icon sets, repoint this type and `components/common/Icon.tsx`.
 */
export type IconName = keyof typeof Feather.glyphMap;
