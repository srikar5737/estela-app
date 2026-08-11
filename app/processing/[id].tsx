import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { ProcessingTimeline } from '@/components/results/ProcessingTimeline';
import { ReviewStatusBadge } from '@/components/results/StatusBadges';
import { PROCESSING } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { useResult } from '@/hooks/useResults';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { ProcessingStage } from '@/types';
import { formatRelative, formatTime } from '@/utils/date';

/** Where the analysis simulation starts, and how far it creeps while watched. */
const START_PROGRESS = 0.44;
const TICK_MS = 1400;

/**
 * The link between the machine and the app — the moment in a pitch where the
 * hardware becomes visible in the software.
 *
 * The progress here is a simulation on a timer, and the screen says so in as many
 * words. Nothing reads live device state, and the notice stays on screen rather
 * than being tucked into a footer.
 */
export default function ProcessingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette } = useTheme();
  const sample = useResult(id);

  const [progress, setProgress] = useState(START_PROGRESS);

  useEffect(() => {
    // Creeps forward, then holds short of complete. It never "finishes", because
    // finishing would imply a real result had arrived.
    const timer = setInterval(() => {
      setProgress((current) => Math.min(current + 0.04, 0.82));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  if (!sample) {
    return (
      <ScreenContainer>
        <AppHeader showBack title={PROCESSING.title} />
        <EmptyState
          icon="search"
          title="Sample not found"
          body="This sample is no longer in the current demo data set."
          actionLabel="Back to results"
          onAction={() => router.replace(ROUTES.history)}
        />
      </ScreenContainer>
    );
  }

  const stages: ProcessingStage[] = [
    {
      id: 'received',
      ...PROCESSING.stages.received,
      at: sample.collectedAt,
      state: 'complete',
    },
    {
      id: 'analysing',
      ...PROCESSING.stages.analysing,
      state: 'active',
      progress,
    },
    {
      id: 'awaiting_review',
      ...PROCESSING.stages.awaiting_review,
      state: 'upcoming',
    },
    {
      id: 'available',
      ...PROCESSING.stages.available,
      state: 'upcoming',
    },
  ];

  return (
    <ScreenContainer>
      <AppHeader showBack title={PROCESSING.title} subtitle={sample.displayName} />

      <FadeIn>
        <Card emphasis="raised" style={styles.hero}>
          <View style={styles.heroHeader}>
            <AppText variant="overline" tone="muted">
              Current status
            </AppText>
            <ReviewStatusBadge status={sample.reviewStatus} size="sm" />
          </View>

          <AppText variant="title2" style={styles.heroTitle}>
            {PROCESSING.stages.analysing.title}
          </AppText>
          <AppText variant="body" tone="secondary">
            Received {formatRelative(sample.collectedAt)} · {formatTime(sample.collectedAt)}
          </AppText>

          {sample.deviceId ? (
            <View style={[styles.device, { backgroundColor: palette.surfaceMuted }]}>
              <Icon name="cpu" size={15} color={palette.inkSecondary} />
              <AppText variant="label" tone="secondary">
                {sample.deviceId}
              </AppText>
            </View>
          ) : null}
        </Card>
      </FadeIn>

      <FadeIn delay={80} style={styles.section}>
        <AppText variant="title3" style={styles.sectionTitle}>
          Progress
        </AppText>
        <Card padding={5}>
          <ProcessingTimeline stages={stages} />
        </Card>
      </FadeIn>

      <FadeIn delay={140} style={styles.section}>
        <View
          style={[
            styles.notice,
            { backgroundColor: palette.indeterminate.bg, borderColor: palette.indeterminate.border },
          ]}
        >
          <Icon name="alert-circle" size={15} color={palette.indeterminate.fg} />
          <AppText variant="caption" color={palette.indeterminate.fg} style={styles.noticeText}>
            {PROCESSING.notice}
          </AppText>
        </View>
      </FadeIn>

      <View style={styles.section}>
        <SecondaryButton label="Back" icon="arrow-left" onPress={() => router.back()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: space[6],
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[5],
  },
  heroTitle: {
    marginBottom: space[1],
  },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[2],
    marginTop: space[4],
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
  },
  section: {
    marginTop: space[7],
  },
  sectionTitle: {
    marginBottom: space[3],
  },
  notice: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  noticeText: {
    flex: 1,
  },
});
