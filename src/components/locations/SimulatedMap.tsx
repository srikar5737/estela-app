import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { LOCATIONS } from '@/constants/copy';
import { DEMO_MAP_LABELS, DEMO_USER_MAP_POSITION } from '@/data/locations';
import { colors } from '@/theme/palette';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import type { EstelaLocation } from '@/types';

const HEIGHT = 210;
const PIN_WIDTH = 30;
const PIN_HEIGHT = 38;

export interface SimulatedMapProps {
  locations: EstelaLocation[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

/**
 * An illustrated map.
 *
 * There is no map provider configured and no API key in this repository, so
 * rather than ship a grey box or a broken tile request, the map is drawn: parks,
 * a street grid, neighbourhood labels, ESTELA pins and a "you are here" dot.
 *
 * Two things it deliberately does not do: pretend to be geographic, and ask for
 * device location. The notice under it says so, and the list beneath is the real,
 * accessible way to choose a location — the pins are a convenience on top.
 *
 * Swapping in a real provider means replacing this component and giving
 * `EstelaLocation` true coordinates instead of `mapPosition`.
 */
export function SimulatedMap({ locations, selectedId, onSelect }: SimulatedMapProps) {
  const { palette } = useTheme();
  const [width, setWidth] = useState(0);

  return (
    <View>
      <View
        style={[styles.frame, { borderColor: palette.border }]}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {width > 0 ? (
          <>
            <Svg width={width} height={HEIGHT}>
              <Rect x={0} y={0} width={width} height={HEIGHT} fill="#EEF2F7" />

              {/* Parkland */}
              <Path
                d={`M-4 ${HEIGHT * 0.1} L${width * 0.24} ${HEIGHT * 0.04} L${width * 0.3} ${
                  HEIGHT * 0.52
                } L${width * 0.06} ${HEIGHT * 0.66} Z`}
                fill="#DCEBDF"
              />
              <Path
                d={`M${width * 0.78} ${HEIGHT * 0.62} L${width + 6} ${HEIGHT * 0.56} L${width + 6} ${
                  HEIGHT + 6
                } L${width * 0.7} ${HEIGHT + 6} Z`}
                fill="#DCEBDF"
              />

              {/* Water along one edge, for orientation rather than accuracy. */}
              <Path
                d={`M${width * 0.9} -4 L${width + 6} -4 L${width + 6} ${HEIGHT * 0.4} L${
                  width * 0.94
                } ${HEIGHT * 0.3} Z`}
                fill="#D6E6F2"
              />

              {/* Street grid. */}
              {[0.22, 0.42, 0.62, 0.82].map((fraction) => (
                <Path
                  key={`h-${fraction}`}
                  d={`M0 ${HEIGHT * fraction} H${width}`}
                  stroke="#FFFFFF"
                  strokeWidth={fraction === 0.42 ? 6 : 3}
                />
              ))}
              {[0.18, 0.38, 0.58, 0.78].map((fraction) => (
                <Path
                  key={`v-${fraction}`}
                  d={`M${width * fraction} 0 V${HEIGHT}`}
                  stroke="#FFFFFF"
                  strokeWidth={fraction === 0.58 ? 6 : 3}
                />
              ))}

              {DEMO_MAP_LABELS.map((label) => (
                <SvgText
                  key={label.text}
                  x={width * label.x}
                  y={HEIGHT * label.y}
                  fill="#8A94A8"
                  fontSize={8}
                  fontFamily={fontFamily.semibold}
                  letterSpacing={0.6}
                >
                  {label.text}
                </SvgText>
              ))}

              {/* "You are here" — a fabricated position, not a real fix. */}
              <Circle
                cx={width * DEMO_USER_MAP_POSITION.x}
                cy={HEIGHT * DEMO_USER_MAP_POSITION.y}
                r={11}
                fill={colors.softNavy}
                opacity={0.18}
              />
              <Circle
                cx={width * DEMO_USER_MAP_POSITION.x}
                cy={HEIGHT * DEMO_USER_MAP_POSITION.y}
                r={5.5}
                fill={colors.softNavy}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </Svg>

            {/* Pins are real touch targets, so they sit above the SVG as views.
                The positioning lives on an outer wrapper rather than on the
                Touchable, whose own style applies to the pressable inside its
                animated wrapper — absolute offsets there would be measured
                against the wrapper instead of the map. */}
            {locations.map((location) => {
              const selected = location.id === selectedId;
              return (
                <View
                  key={location.id}
                  style={[
                    styles.pin,
                    {
                      left: width * location.mapPosition.x - PIN_WIDTH / 2,
                      top: HEIGHT * location.mapPosition.y - PIN_HEIGHT,
                    },
                  ]}
                >
                  <Touchable
                    onPress={() => onSelect(location.id)}
                    pressScale={0.9}
                    focusRadius={radius.pill}
                    style={styles.pinTouch}
                    accessibilityRole="button"
                    accessibilityLabel={location.name}
                  >
                    <View
                      style={[
                        styles.pinBody,
                        {
                          backgroundColor: selected ? colors.softNavy : palette.brand,
                          borderColor: palette.surface,
                        },
                      ]}
                    >
                      <TulipMark size={15} color={palette.inkInverse} variant="solid" />
                    </View>
                    <View
                      style={[
                        styles.pinTail,
                        { borderTopColor: selected ? colors.softNavy : palette.brand },
                      ]}
                    />
                  </Touchable>
                </View>
              );
            })}
          </>
        ) : (
          <View style={{ height: HEIGHT }} />
        )}
      </View>

      <View style={styles.notice}>
        <Icon name="info" size={13} color={palette.inkMuted} />
        <AppText variant="caption" tone="muted" style={styles.noticeText}>
          {LOCATIONS.mapNotice}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: HEIGHT,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  pin: {
    position: 'absolute',
    width: PIN_WIDTH,
  },
  pinTouch: {
    alignItems: 'center',
  },
  pinBody: {
    width: PIN_WIDTH,
    height: PIN_WIDTH,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    marginTop: space[2],
  },
  noticeText: {
    flex: 1,
  },
});
