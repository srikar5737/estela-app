import { useState } from 'react';
import { LayoutAnimation, Platform, StyleSheet, UIManager, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { Touchable } from '@/components/common/Touchable';
import { getTestType } from '@/constants/testTypes';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { TestTypeId } from '@/types';

// Required for LayoutAnimation on old-architecture Android builds; harmless
// elsewhere.
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface EducationalInfoCardProps {
  /** Which test type's explanation to show. Defaults to hematocrit. */
  testType?: TestTypeId;
  /** Overrides the test type's own copy, if supplied. */
  title?: string;
  summary?: string;
  detail?: string;
  /** Start open — used on the result detail screen, where it's the point. */
  defaultExpanded?: boolean;
}

/**
 * The plain-language explanation of what the measurement is.
 *
 * Collapsed by default on the dashboard so it never competes with the result,
 * expandable for anyone who wants it. The summary is always visible — the
 * expansion adds context, it doesn't hide the substance.
 */
export function EducationalInfoCard({
  testType = 'hematocrit',
  title,
  summary,
  detail,
  defaultExpanded = false,
}: EducationalInfoCardProps) {
  const { palette } = useTheme();
  const reducedMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const def = getTestType(testType);
  const resolvedTitle = title ?? def.educational.sectionTitle;
  const resolvedSummary = summary ?? def.educational.summary;
  const resolvedDetail = detail ?? def.educational.detail;

  const toggle = () => {
    if (!reducedMotion) {
      LayoutAnimation.configureNext({
        duration: 220,
        create: { type: 'easeInEaseOut', property: 'opacity' },
        update: { type: 'easeInEaseOut' },
        delete: { type: 'easeInEaseOut', property: 'opacity' },
      });
    }
    setExpanded((current) => !current);
  };

  return (
    <Touchable
      onPress={toggle}
      pressScale={1}
      focusRadius={radius.lg}
      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      accessibilityLabel={resolvedTitle}
      accessibilityHint={expanded ? 'Collapses the explanation' : 'Expands the explanation'}
    >
      <View style={styles.header}>
        <View style={[styles.iconTile, { backgroundColor: palette.brandSoft }]}>
          <Icon name={def.icon} size={15} color={palette.brand} />
        </View>
        <AppText variant="title3" style={styles.title}>
          {resolvedTitle}
        </AppText>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.inkMuted} />
      </View>

      <AppText variant="body" tone="secondary" style={styles.summary}>
        {resolvedSummary}
      </AppText>

      {expanded ? (
        <AppText variant="body" tone="muted" style={styles.detail}>
          {resolvedDetail}
        </AppText>
      ) : null}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  iconTile: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
  },
  summary: {
    marginTop: space[3],
  },
  detail: {
    marginTop: space[3],
  },
});
