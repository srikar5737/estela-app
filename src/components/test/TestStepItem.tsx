import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { categoryColors } from '@/theme/healthState';
import type { CategoryTone } from '@/theme/palette';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { IconName } from '@/types';

const TILE = 48;

export interface TestStepItemProps {
  /** 1-based, shown beside the title. */
  index: number;
  icon: IconName;
  tone: CategoryTone;
  title: string;
  body: string;
  /** Draws the connector down to the next step. */
  last?: boolean;
}

/**
 * One step in the instructional testing flow.
 *
 * Numbered as well as ordered, so the sequence survives being read out by a
 * screen reader where the vertical connector conveys nothing.
 */
export function TestStepItem({ index, icon, tone, title, body, last = false }: TestStepItemProps) {
  const { palette } = useTheme();
  const colors = categoryColors(palette, tone);

  return (
    <View style={styles.step} accessible accessibilityLabel={`Step ${index}. ${title}. ${body}`}>
      <View style={styles.rail}>
        <View style={[styles.tile, { backgroundColor: colors.bg, borderColor: colors.border }]}>
          <Icon name={icon} size={20} color={colors.fg} />
        </View>
        {!last ? <View style={[styles.connector, { borderColor: palette.borderStrong }]} /> : null}
      </View>

      <View style={[styles.body, last ? null : styles.bodySpacing]}>
        <View style={styles.titleRow}>
          <AppText variant="caption" tone="muted" numeric>
            {index}
          </AppText>
          <AppText variant="bodyStrong" style={styles.title}>
            {title}
          </AppText>
        </View>
        <AppText variant="caption" tone="secondary">
          {body}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: {
    flexDirection: 'row',
    gap: space[4],
  },
  rail: {
    width: TILE,
    alignItems: 'center',
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    flex: 1,
    // A dashed rule, as in the reference — drawn as a bordered zero-width view so
    // it needs no extra dependency.
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    marginVertical: space[2],
    minHeight: 18,
  },
  body: {
    flex: 1,
    paddingTop: space[2],
    gap: 3,
  },
  bodySpacing: {
    paddingBottom: space[6],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  title: {
    flex: 1,
  },
});
