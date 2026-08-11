import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { EmptyState } from '@/components/common/States';
import { InsightCard } from '@/components/insights/InsightCard';
import { INSIGHTS } from '@/constants/copy';
import { DEMO_INSIGHTS } from '@/data/insights';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { InsightTab } from '@/types';

const TABS: { id: InsightTab; label: string }[] = [
  { id: 'for_you', label: INSIGHTS.tabs.for_you },
  { id: 'trends', label: INSIGHTS.tabs.trends },
  { id: 'learn', label: INSIGHTS.tabs.learn },
];

/**
 * Personalised insights.
 *
 * Every card here describes what the demonstration data shows, or explains what a
 * measurement is. None concludes anything about the patient's health — the notice
 * at the top says so before the first card is read, rather than burying it at the
 * bottom where it would be missed.
 */
export default function InsightsRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const [tab, setTab] = useState<InsightTab>('for_you');

  const visible = useMemo(() => DEMO_INSIGHTS.filter((item) => item.tab === tab), [tab]);

  return (
    <ScreenContainer clearsTabBar>
      <BrandHeader title={INSIGHTS.title} />

      <View style={styles.tabs}>
        <SegmentedTabs options={TABS} value={tab} onChange={setTab} />
      </View>

      <View
        style={[
          styles.notice,
          { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
        ]}
      >
        <Icon name="info" size={15} color={palette.inkMuted} />
        <AppText variant="caption" tone="muted" style={styles.noticeText}>
          {INSIGHTS.notice}
        </AppText>
      </View>

      {visible.length === 0 ? (
        <EmptyState icon="zap" title={INSIGHTS.emptyTitle} body={INSIGHTS.emptyBody} />
      ) : (
        <View style={styles.list}>
          {visible.map((insight, index) => (
            <FadeIn key={insight.id} delay={index * 60}>
              <InsightCard
                insight={insight}
                onPress={insight.href ? () => router.push(insight.href!) : undefined}
              />
            </FadeIn>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabs: {
    marginTop: space[5],
  },
  notice: {
    flexDirection: 'row',
    gap: space[3],
    marginTop: space[5],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  noticeText: {
    flex: 1,
  },
  list: {
    marginTop: space[5],
    gap: space[3],
  },
});
