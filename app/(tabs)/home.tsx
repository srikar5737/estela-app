import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { Disclaimer } from '@/components/common/Disclaimer';
import { FadeIn } from '@/components/common/FadeIn';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { SelectSheet } from '@/components/common/SelectSheet';
import {
  EmptyState,
  ErrorState,
  ListRowSkeleton,
  ResultCardSkeleton,
  Skeleton,
} from '@/components/common/States';
import { HealthTrendChart } from '@/components/home/HealthTrendChart';
import { LatestTestHeroCard } from '@/components/home/LatestTestHeroCard';
import { MeasurementCard } from '@/components/home/MeasurementCard';
import { EducationalInfoCard } from '@/components/results/EducationalInfoCard';
import { HistoryItem } from '@/components/results/HistoryItem';
import { SampleInFlightCard } from '@/components/results/SampleInFlightCard';
import { HISTORY, HOME } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_MEASUREMENTS, DEMO_TRENDS } from '@/data/measurements';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useResults } from '@/hooks/useResults';
import { useTheme } from '@/theme/ThemeProvider';
import { screenGutter, space } from '@/theme/tokens';
import { greetingFor } from '@/utils/date';

const PREVIEW_COUNT = 2;
const MEASUREMENT_CARD_WIDTH = 132;

/**
 * The dashboard.
 *
 * Ordered by what a patient actually wants to know: is anything in flight, what
 * did my last test say, what are my headline measurements, and how have they
 * moved. Everything else is one tap away rather than on this screen.
 */
export default function HomeRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { patient, retry } = useDemoData();
  const { latest, inFlight, history, loadState } = useResults();

  const [seriesId, setSeriesId] = useState(DEMO_TRENDS[0]?.id ?? 'hydration');
  const series = DEMO_TRENDS.find((item) => item.id === seriesId) ?? DEMO_TRENDS[0];

  const previous = history.slice(1, 1 + PREVIEW_COUNT);

  if (loadState === 'loading') {
    return (
      <ScreenContainer clearsTabBar>
        <BrandHeader />
        <View style={styles.greeting}>
          <Skeleton width="46%" height={22} />
          <Skeleton width="34%" height={13} style={{ marginTop: space[2] }} />
        </View>
        <ResultCardSkeleton />
        <View style={styles.section}>
          <Skeleton width="42%" height={17} />
          <View style={{ marginTop: space[3] }}>
            <ListRowSkeleton />
            <ListRowSkeleton />
          </View>
        </View>
      </ScreenContainer>
    );
  }

  if (loadState === 'error') {
    return (
      <ScreenContainer clearsTabBar>
        <BrandHeader />
        <ErrorState
          title={HISTORY.errorTitle}
          body={HISTORY.errorBody}
          actionLabel={HISTORY.retry}
          onRetry={retry}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer clearsTabBar>
      <BrandHeader />

      <FadeIn>
        <View style={styles.greeting}>
          <View style={styles.greetingRow}>
            <View style={[styles.avatar, { backgroundColor: palette.brandSoft }]}>
              <TulipMark size={18} color={palette.brand} />
            </View>
            <AppText variant="title2" numberOfLines={1} style={styles.greetingText}>
              {greetingFor()}, {patient.firstName}
            </AppText>
          </View>
          <AppText variant="body" tone="secondary">
            {HOME.overviewSubtitle}
          </AppText>
          <AppText variant="caption" tone="muted" style={styles.demoNote}>
            {HOME.demoBanner}
          </AppText>
        </View>
      </FadeIn>

      {/* A sample in the analyser sits above the result: it is the newer fact. */}
      {inFlight && latest ? (
        <FadeIn delay={50} style={styles.inFlight}>
          <SampleInFlightCard
            sample={inFlight}
            variant="strip"
            onPress={() => router.push(ROUTES.processing(inFlight.id))}
          />
        </FadeIn>
      ) : null}

      {latest ? (
        <FadeIn delay={100}>
          <LatestTestHeroCard
            result={latest}
            onPress={() => router.push(ROUTES.result(latest.id))}
          />
        </FadeIn>
      ) : inFlight ? (
        <FadeIn delay={50}>
          <SampleInFlightCard
            sample={inFlight}
            variant="hero"
            onPress={() => router.push(ROUTES.processing(inFlight.id))}
          />
        </FadeIn>
      ) : (
        <EmptyState icon="inbox" title={HISTORY.emptyTitle} body={HISTORY.emptyBody} />
      )}

      <FadeIn delay={160} style={styles.section}>
        <SectionHeader
          title={HOME.measurementsTitle}
          actionLabel={HOME.measurementsAction}
          onAction={() => router.push(ROUTES.insights)}
        />
        {/* Horizontal so a fourth category can be added without a redesign. */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.measurementScroll}
          contentContainerStyle={styles.measurementRow}
        >
          {DEMO_MEASUREMENTS.map((measurement) => (
            <MeasurementCard
              key={measurement.id}
              measurement={measurement}
              width={MEASUREMENT_CARD_WIDTH}
              onPress={() => setSeriesId(measurement.id)}
            />
          ))}
        </ScrollView>
      </FadeIn>

      {series ? (
        <FadeIn delay={220} style={styles.section}>
          <View style={styles.trendHeader}>
            <AppText variant="title3" style={styles.trendTitle}>
              {HOME.trendsTitle}
            </AppText>
            <SelectSheet
              title="Measurement"
              accessibilityLabel="Choose a measurement"
              value={seriesId}
              onChange={setSeriesId}
              options={DEMO_TRENDS.map((item) => ({ id: item.id, label: item.name }))}
            />
          </View>
          <Card padding={4}>
            <HealthTrendChart series={series} />
          </Card>
        </FadeIn>
      ) : null}

      {previous.length > 0 ? (
        <FadeIn delay={270} style={styles.section}>
          <SectionHeader
            title={HOME.previousTitle}
            actionLabel={HOME.previousAction}
            onAction={() => router.push(ROUTES.history)}
          />
          <Card padding={4}>
            {previous.map((result, index) => (
              <HistoryItem
                key={result.id}
                result={result}
                last={index === previous.length - 1}
                onPress={() => router.push(ROUTES.result(result.id))}
              />
            ))}
          </Card>
        </FadeIn>
      ) : null}

      {latest || inFlight ? (
        <FadeIn delay={320} style={styles.section}>
          <EducationalInfoCard testType={(latest ?? inFlight)?.testType} />
        </FadeIn>
      ) : null}

      <View style={styles.section}>
        <Disclaimer />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  greeting: {
    marginTop: space[4],
    marginBottom: space[5],
    gap: 2,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    marginBottom: space[1],
  },
  greetingText: {
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoNote: {
    marginTop: space[2],
  },
  inFlight: {
    marginBottom: space[3],
  },
  section: {
    marginTop: space[7],
  },
  // Bleeds the horizontal row to the screen edges while keeping the gutter as
  // the first card's leading inset.
  measurementScroll: {
    marginHorizontal: -screenGutter,
  },
  measurementRow: {
    paddingHorizontal: screenGutter,
    gap: space[3],
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[3],
  },
  trendTitle: {
    flex: 1,
  },
});
