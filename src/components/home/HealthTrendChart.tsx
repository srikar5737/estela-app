import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop } from 'react-native-svg';

import { AppText } from '@/components/common/AppText';
import { colors } from '@/theme/palette';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { TrendSeries } from '@/types';
import { formatDayMonth } from '@/utils/date';

const HEIGHT = 150;
const PAD = { top: 12, right: 6, bottom: 6, left: 30 };
const AXIS_STEPS = 4;
const DATE_LABELS = 5;

export interface HealthTrendChartProps {
  series: TrendSeries;
}

/**
 * The dashboard trend chart: a soft area under a navy line, with the latest point
 * called out.
 *
 * It shows what was measured and nothing more — no trend line, no projection, no
 * forecast. The accessible summary carries the same information in words, so the
 * chart is never the only way to get it.
 */
export function HealthTrendChart({ series }: HealthTrendChartProps) {
  const { palette } = useTheme();
  const [width, setWidth] = useState(0);

  const chartWidth = Math.max(width - PAD.left - PAD.right, 1);
  const chartHeight = HEIGHT - PAD.top - PAD.bottom;

  const { axisMin, axisMax, points } = series;
  const span = axisMax - axisMin || 1;

  const x = (index: number) =>
    PAD.left + (points.length === 1 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth);
  const y = (value: number) => PAD.top + (1 - (value - axisMin) / span) * chartHeight;

  /** A smooth path through the points using midpoint quadratics. */
  const linePath = points
    .map((point, index) => {
      const px = x(index);
      const py = y(point.value);
      if (index === 0) return `M${px},${py}`;
      const prev = points[index - 1]!;
      const cx = (x(index - 1) + px) / 2;
      return `Q${cx},${y(prev.value)} ${cx},${(y(prev.value) + py) / 2} T${px},${py}`;
    })
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L${x(points.length - 1)},${PAD.top + chartHeight} L${x(0)},${
          PAD.top + chartHeight
        } Z`
      : '';

  const last = points[points.length - 1];
  const axisValues = Array.from(
    { length: AXIS_STEPS + 1 },
    (_, index) => axisMin + (span * index) / AXIS_STEPS,
  );

  /** Evenly spaced date labels rather than one per point, which would crowd. */
  const labelIndices = Array.from({ length: Math.min(DATE_LABELS, points.length) }, (_, index) =>
    Math.round((index * (points.length - 1)) / Math.max(DATE_LABELS - 1, 1)),
  );

  return (
    <View
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={series.summary}
    >
      {width > 0 && last ? (
        <>
          <Svg width={width} height={HEIGHT}>
            <Defs>
              <LinearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.softNavy} stopOpacity={0.18} />
                <Stop offset="1" stopColor={colors.softNavy} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            {/* Horizontal guides, kept very light so they never compete. */}
            {axisValues.map((value) => (
              <Line
                key={`guide-${value}`}
                x1={PAD.left}
                y1={y(value)}
                x2={PAD.left + chartWidth}
                y2={y(value)}
                stroke={palette.border}
                strokeWidth={1}
              />
            ))}

            {areaPath ? <Path d={areaPath} fill="url(#trendFill)" /> : null}

            <Path
              d={linePath}
              fill="none"
              stroke={palette.brand}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Dashed drop line to the latest reading. */}
            <Line
              x1={x(points.length - 1)}
              y1={y(last.value)}
              x2={x(points.length - 1)}
              y2={PAD.top + chartHeight}
              stroke={palette.borderStrong}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <Circle
              cx={x(points.length - 1)}
              cy={y(last.value)}
              r={6}
              fill={palette.brand}
              stroke={palette.surface}
              strokeWidth={2.5}
            />
          </Svg>

          {/* Axis values, positioned in the left gutter against the guides. */}
          {axisValues.map((value) => (
            <View key={`axis-${value}`} style={[styles.axisLabel, { top: y(value) - 8 }]}>
              <AppText variant="caption" tone="muted" align="right" numeric style={styles.axisText}>
                {Number.isInteger(value) ? value : value.toFixed(1)}
              </AppText>
            </View>
          ))}
        </>
      ) : (
        <View style={{ height: HEIGHT }} />
      )}

      {width > 0 ? (
        <View style={styles.dates}>
          {labelIndices.map((index) => {
            const point = points[index];
            if (!point) return null;
            const left = Math.min(Math.max(x(index) - 24, 0), Math.max(width - 48, 0));
            return (
              <View key={`date-${point.at}`} style={[styles.dateLabel, { left }]}>
                <AppText variant="caption" tone="muted" align="center">
                  {formatDayMonth(point.at)}
                </AppText>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  axisLabel: {
    position: 'absolute',
    left: 0,
    width: PAD.left - 6,
  },
  axisText: {
    fontSize: 10,
    lineHeight: 14,
  },
  dates: {
    height: 18,
    marginTop: space[1],
  },
  dateLabel: {
    position: 'absolute',
    width: 48,
  },
});
