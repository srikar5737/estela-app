import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect } from 'react-native-svg';

import { AppText } from '@/components/common/AppText';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { TrendPoint } from '@/types';
import { formatMonthShort } from '@/utils/date';
import { formatValue } from '@/utils/range';

import { rangeStatusColors } from './statusColors';

const HEIGHT = 172;
const PAD = { top: 16, right: 42, bottom: 4, left: 6 };
const LABEL_WIDTH = 44;

export interface TrendChartProps {
  /** Oldest to newest. */
  points: TrendPoint[];
  /** Bounds from the most recent panel — drawn as the shaded band. */
  referenceMin?: number;
  referenceMax?: number;
  unit: string;
  /** What these points measure, e.g. "Hematocrit" — used only in the a11y label. */
  label: string;
}

/**
 * A series of results over time.
 *
 * Kept deliberately plain: a line, the points, and the reference band behind
 * them. There is no trend line, no projection and no forecast — this shows what
 * was measured and nothing that could be mistaken for a prediction.
 *
 * Axis labels are real text rather than SVG text, so they use the same type ramp
 * as the rest of the app.
 */
export function TrendChart({ points, referenceMin, referenceMax, unit, label }: TrendChartProps) {
  const { palette } = useTheme();
  const [width, setWidth] = useState(0);

  if (points.length < 2) {
    return (
      <View style={[styles.sparse, { backgroundColor: palette.surfaceMuted }]}>
        <AppText variant="caption" tone="muted" align="center">
          A trend appears once you have at least two results.
        </AppText>
      </View>
    );
  }

  const chartWidth = Math.max(width - PAD.left - PAD.right, 1);
  const chartHeight = HEIGHT - PAD.top - PAD.bottom;

  const values = points.map((point) => point.value);
  const candidates = [...values];
  if (typeof referenceMin === 'number') candidates.push(referenceMin);
  if (typeof referenceMax === 'number') candidates.push(referenceMax);

  const rawMin = Math.min(...candidates);
  const rawMax = Math.max(...candidates);
  // Breathing room so points never touch the frame edges.
  const headroom = Math.max((rawMax - rawMin) * 0.22, 1);
  const yMin = rawMin - headroom;
  const yMax = rawMax + headroom;

  const x = (index: number) => PAD.left + (index / (points.length - 1)) * chartWidth;
  const y = (value: number) => PAD.top + (1 - (value - yMin) / (yMax - yMin)) * chartHeight;

  const polyline = points.map((point, index) => `${x(index)},${y(point.value)}`).join(' ');

  const bandTop = typeof referenceMax === 'number' ? y(referenceMax) : null;
  const bandBottom = typeof referenceMin === 'number' ? y(referenceMin) : null;

  const summary = points
    .map((point) => `${formatMonthShort(point.collectedAt)} ${formatValue(point.value)}`)
    .join(', ');

  return (
    <View>
      <View
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        accessible
        accessibilityRole="image"
        accessibilityLabel={
          `${label} over the last ${points.length} results, in ${unit}: ${summary}.` +
          (bandTop !== null && bandBottom !== null
            ? ` Reference range ${formatValue(referenceMin)} to ${formatValue(referenceMax)}.`
            : '')
        }
      >
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {/* Reference band, drawn behind everything else. */}
            {bandTop !== null && bandBottom !== null ? (
              <>
                <Rect
                  x={PAD.left}
                  y={bandTop}
                  width={chartWidth}
                  height={Math.max(bandBottom - bandTop, 1)}
                  fill={palette.within.bg}
                  rx={4}
                />
                <Line
                  x1={PAD.left}
                  y1={bandTop}
                  x2={PAD.left + chartWidth}
                  y2={bandTop}
                  stroke={palette.within.border}
                  strokeWidth={1}
                />
                <Line
                  x1={PAD.left}
                  y1={bandBottom}
                  x2={PAD.left + chartWidth}
                  y2={bandBottom}
                  stroke={palette.within.border}
                  strokeWidth={1}
                />
              </>
            ) : null}

            <Polyline
              points={polyline}
              fill="none"
              stroke={palette.brand}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {points.map((point, index) => {
              const colors = rangeStatusColors(palette, point.rangeStatus);
              const latest = index === points.length - 1;
              return (
                <Circle
                  key={point.id}
                  cx={x(index)}
                  cy={y(point.value)}
                  r={latest ? 6 : 4.5}
                  fill={latest ? colors.fg : palette.surface}
                  stroke={latest ? palette.surface : colors.fg}
                  strokeWidth={2}
                />
              );
            })}
          </Svg>
        ) : (
          <View style={{ height: HEIGHT }} />
        )}

        {/* Bound labels, pinned to the band edges in the right-hand gutter. */}
        {width > 0 && bandTop !== null && bandBottom !== null ? (
          <>
            <View style={[styles.boundLabel, { top: bandTop - 9 }]}>
              <AppText variant="caption" tone="muted" numeric>
                {formatValue(referenceMax)}
              </AppText>
            </View>
            <View style={[styles.boundLabel, { top: bandBottom - 9 }]}>
              <AppText variant="caption" tone="muted" numeric>
                {formatValue(referenceMin)}
              </AppText>
            </View>
          </>
        ) : null}
      </View>

      {/* Timeline. */}
      {width > 0 ? (
        <View style={styles.axis}>
          {points.map((point, index) => (
            <View
              key={point.id}
              style={[
                styles.axisLabel,
                {
                  left: Math.min(
                    Math.max(x(index) - LABEL_WIDTH / 2, 0),
                    Math.max(width - LABEL_WIDTH, 0),
                  ),
                },
              ]}
            >
              <AppText variant="caption" tone="muted" align="center">
                {formatMonthShort(point.collectedAt)}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sparse: {
    paddingVertical: space[6],
    paddingHorizontal: space[4],
    borderRadius: 12,
  },
  boundLabel: {
    position: 'absolute',
    right: 0,
    width: 38,
  },
  axis: {
    height: 20,
    marginTop: space[1],
  },
  axisLabel: {
    position: 'absolute',
    width: LABEL_WIDTH,
  },
});
