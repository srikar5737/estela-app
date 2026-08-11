import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { Card } from '@/components/common/Card';
import { Disclaimer } from '@/components/common/Disclaimer';
import { FadeIn } from '@/components/common/FadeIn';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import {
  EmptyState,
  ErrorState,
  ListRowSkeleton,
  Skeleton,
} from '@/components/common/States';
import { HistoryItem } from '@/components/results/HistoryItem';
import { TrendChart } from '@/components/results/TrendChart';
import { HISTORY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useResults } from '@/hooks/useResults';
import { radius, space } from '@/theme/tokens';
import type { BloodTestResult } from '@/types';

type Filter = 'all' | 'reviewed' | 'pending';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: HISTORY.filters.all },
  { id: 'reviewed', label: HISTORY.filters.reviewed },
  { id: 'pending', label: HISTORY.filters.pending },
];

function matchesFilter(result: BloodTestResult, filter: Filter): boolean {
  if (filter === 'all') return true;
  const settled = result.reviewStatus === 'reviewed' || result.reviewStatus === 'released';
  return filter === 'reviewed' ? settled : !settled;
}

/**
 * Test history, with the trend above it.
 *
 * The filter splits on review status rather than on range status. Letting someone
 * filter to "abnormal results" would invite exactly the kind of self-assessment
 * this app is trying not to encourage.
 */
export default function HistoryRoute() {
  const router = useRouter();
  const { retry } = useDemoData();
  const { all, history, trend, latest, loadState } = useResults();
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(
    () => all.filter((result) => matchesFilter(result, filter)),
    [all, filter],
  );

  const header = <BrandHeader title={HISTORY.title} />;

  if (loadState === 'loading') {
    return (
      <ScreenContainer clearsTabBar>
        {header}
        <View style={styles.section}>
          <Skeleton height={172} radius={radius.lg} />
        </View>
        <View style={styles.section}>
          <ListRowSkeleton />
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>
      </ScreenContainer>
    );
  }

  if (loadState === 'error') {
    return (
      <ScreenContainer clearsTabBar>
        {header}
        <ErrorState
          title={HISTORY.errorTitle}
          body={HISTORY.errorBody}
          actionLabel={HISTORY.retry}
          onRetry={retry}
        />
      </ScreenContainer>
    );
  }

  if (all.length === 0) {
    return (
      <ScreenContainer clearsTabBar>
        {header}
        <EmptyState icon="inbox" title={HISTORY.emptyTitle} body={HISTORY.emptyBody} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer clearsTabBar>
      {header}

      {trend.length >= 2 ? (
        <FadeIn style={styles.section}>
          <SectionHeader
            title={HISTORY.trendTitle(latest?.displayName ?? 'Result')}
            caption={HISTORY.trendCaption}
          />
          <Card padding={4}>
            <TrendChart
              points={trend}
              referenceMin={latest?.referenceMin}
              referenceMax={latest?.referenceMax}
              unit={latest?.unit ?? '%'}
              label={latest?.displayName ?? 'Result'}
            />
          </Card>
        </FadeIn>
      ) : null}

      {/* Only worth showing once there is enough history for it to do something. */}
      {history.length > 2 ? (
        <FadeIn delay={70} style={styles.filters}>
          <SegmentedTabs options={FILTERS} value={filter} onChange={setFilter} variant="pill" />
        </FadeIn>
      ) : null}

      <FadeIn delay={130} style={styles.section}>
        {visible.length > 0 ? (
          <Card padding={4}>
            {visible.map((result, index) => (
              <HistoryItem
                key={result.id}
                result={result}
                last={index === visible.length - 1}
                onPress={() =>
                  router.push(
                    result.reviewStatus === 'processing'
                      ? ROUTES.processing(result.id)
                      : ROUTES.result(result.id),
                  )
                }
              />
            ))}
          </Card>
        ) : (
          <EmptyState
            icon="filter"
            title="Nothing in this view"
            body="No results match the filter you have selected."
            actionLabel={HISTORY.filters.all}
            onAction={() => setFilter('all')}
          />
        )}
      </FadeIn>

      <View style={styles.section}>
        <Disclaimer />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: space[6],
  },
  filters: {
    marginTop: space[6],
  },
});
