import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Disclaimer } from '@/components/common/Disclaimer';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { ClinicianNoteCard } from '@/components/results/ClinicianNoteCard';
import { EducationalInfoCard } from '@/components/results/EducationalInfoCard';
import { ReferenceRangeBar } from '@/components/results/ReferenceRangeBar';
import { ResultValue } from '@/components/results/ResultValue';
import { ResultStatusBadge, ReviewStatusBadge } from '@/components/results/StatusBadges';
import { MEDICAL, RANGE_STATUS, REVIEW_STATUS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { useResult } from '@/hooks/useResults';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { formatDateTime, formatDateLong } from '@/utils/date';

/**
 * The full result.
 *
 * Structured the way the questions actually arrive: what did it come to, what is
 * this measurement, has anyone reviewed it, what did they say, and what should I
 * not read into it. Range status and review status are presented as two separate
 * facts throughout, never merged into a single verdict.
 */
export default function ResultDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette } = useTheme();
  const result = useResult(id);

  if (!result) {
    return (
      <ScreenContainer>
        <AppHeader showBack title="Result" />
        <EmptyState
          icon="search"
          title="Result not found"
          body="This result is no longer in the current demo data set."
          actionLabel="Back to results"
          onAction={() => router.replace(ROUTES.history)}
        />
      </ScreenContainer>
    );
  }

  const range = RANGE_STATUS[result.rangeStatus];
  const review = REVIEW_STATUS[result.reviewStatus];
  const outOfRange = result.rangeStatus === 'below_range' || result.rangeStatus === 'above_range';

  return (
    <ScreenContainer>
      <AppHeader showBack title={result.displayName} subtitle={result.shortName} />

      {/* ── Your result ─────────────────────────────────────────────────── */}
      <FadeIn>
        <Card emphasis="raised" style={styles.hero}>
          <AppText variant="overline" tone="muted">
            Your result
          </AppText>

          <View style={styles.value}>
            <ResultValue value={result.value} unit={result.unit} size="detail" />
          </View>

          <View style={styles.badges}>
            <ResultStatusBadge status={result.rangeStatus} />
            <ReviewStatusBadge status={result.reviewStatus} />
          </View>

          <AppText variant="body" tone="secondary" style={styles.statusHelp}>
            {range.help}
          </AppText>

          <View style={styles.bar}>
            <ReferenceRangeBar result={result} />
          </View>

          <View style={[styles.reference, { borderTopColor: palette.border }]}>
            <View style={styles.referenceRow}>
              <AppText variant="label" tone="secondary">
                Reference range
              </AppText>
              <AppText variant="label" numeric>
                {result.referenceLabel}
              </AppText>
            </View>
            <AppText variant="caption" tone="muted">
              {result.referenceSource}
            </AppText>
          </View>

          {outOfRange ? (
            <View
              style={[
                styles.contextNote,
                { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
              ]}
            >
              <Icon name="info" size={15} color={palette.inkMuted} />
              <AppText variant="caption" tone="secondary" style={styles.contextText}>
                {MEDICAL.outOfRangeNote}
              </AppText>
            </View>
          ) : null}
        </Card>
      </FadeIn>

      {/* ── What this measures ──────────────────────────────────────────── */}
      <FadeIn delay={70} style={styles.section}>
        <EducationalInfoCard testType={result.testType} defaultExpanded />
      </FadeIn>

      {/* ── Review information ──────────────────────────────────────────── */}
      <FadeIn delay={130} style={styles.section}>
        <AppText variant="title3" style={styles.sectionTitle}>
          Review information
        </AppText>
        <Card padding={4}>
          <DetailRow label="Sample collected" value={formatDateTime(result.collectedAt)} />
          <DetailRow
            label="Analysis completed"
            value={result.completedAt ? formatDateTime(result.completedAt) : 'In progress'}
          />
          <DetailRow label="Review status" value={review.label} />
          <DetailRow
            label="Reviewed"
            value={result.reviewedAt ? formatDateLong(result.reviewedAt) : 'Not yet reviewed'}
          />
          <DetailRow
            label="Reviewed by"
            value={
              result.reviewedBy
                ? `${result.reviewedBy.name} · ${result.reviewedBy.role}`
                : 'Awaiting a clinician'
            }
          />
          <DetailRow label="Analyser" value={result.deviceId ?? 'Not recorded'} last />
        </Card>

        <AppText variant="caption" tone="muted" style={styles.reviewHelp}>
          {review.help}
        </AppText>
      </FadeIn>

      {/* ── Clinician note ──────────────────────────────────────────────── */}
      <FadeIn delay={190} style={styles.section}>
        <AppText variant="title3" style={styles.sectionTitle}>
          Clinician note
        </AppText>
        <ClinicianNoteCard
          note={result.clinicianNote}
          reviewer={result.reviewedBy}
          reviewedAt={result.reviewedAt}
        />
      </FadeIn>

      {/* ── Questions to ask ───────────────────────────────────────────── */}
      <FadeIn delay={250} style={styles.section}>
        <AppText variant="title3" style={styles.sectionTitle}>
          {MEDICAL.questionsTitle}
        </AppText>
        <Card padding={4}>
          {MEDICAL.questions.map((question, index) => (
            <View
              key={question}
              style={[
                styles.question,
                index < MEDICAL.questions.length - 1
                  ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border }
                  : null,
              ]}
            >
              <View style={[styles.questionMark, { backgroundColor: palette.brandSoft }]}>
                <AppText variant="label" tone="brand" numeric>
                  {index + 1}
                </AppText>
              </View>
              <AppText variant="body" tone="secondary" style={styles.questionText}>
                {question}
              </AppText>
            </View>
          ))}
        </Card>
      </FadeIn>

      {/* ── Important note ─────────────────────────────────────────────── */}
      <FadeIn delay={300} style={styles.section}>
        <Disclaimer variant="boxed" />
        <AppText variant="caption" tone="muted" style={styles.rangeNote}>
          {MEDICAL.referenceRangeNote}
        </AppText>
      </FadeIn>

      <View style={styles.section}>
        <SecondaryButton label="Back to results" icon="arrow-left" onPress={() => router.back()} />
      </View>
    </ScreenContainer>
  );
}

function DetailRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  const { palette } = useTheme();

  return (
    <View
      style={[
        styles.detailRow,
        !last
          ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border }
          : null,
      ]}
    >
      <AppText variant="caption" tone="muted" style={styles.detailLabel}>
        {label}
      </AppText>
      <AppText variant="label" align="right" style={styles.detailValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: space[6],
  },
  value: {
    marginTop: space[3],
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
    marginTop: space[4],
  },
  statusHelp: {
    marginTop: space[3],
  },
  bar: {
    marginTop: space[6],
  },
  reference: {
    marginTop: space[5],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: space[1],
  },
  referenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  contextNote: {
    flexDirection: 'row',
    gap: space[3],
    marginTop: space[4],
    padding: space[4],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  contextText: {
    flex: 1,
  },
  section: {
    marginTop: space[7],
  },
  sectionTitle: {
    marginBottom: space[3],
  },
  reviewHelp: {
    marginTop: space[3],
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[4],
    paddingVertical: space[3],
    minHeight: 44,
  },
  detailLabel: {
    flexShrink: 0,
  },
  detailValue: {
    flex: 1,
  },
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
  },
  questionMark: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionText: {
    flex: 1,
  },
  rangeNote: {
    marginTop: space[4],
  },
});
