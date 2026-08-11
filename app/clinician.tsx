import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { Badge } from '@/components/common/Badge';
import { PrimaryButton, TextButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { TextField } from '@/components/common/TextField';
import { Touchable } from '@/components/common/Touchable';
import { rangeStatusColors } from '@/components/results/statusColors';
import { CLINICIAN, RANGE_STATUS } from '@/constants/copy';
import { DEMO_REVIEW_QUEUE } from '@/data/clinicianQueue';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { formatRelative } from '@/utils/date';
import { formatValue } from '@/utils/range';

/**
 * The reviewer side of the workflow, in one screen.
 *
 * Deliberately small: this exists to close the loop in a demo — a result moves
 * from "awaiting review" to "released to you" because a person decided it should.
 * It is not, and should not grow into, a clinical workstation.
 *
 * Sample references are pseudonymous. No patient names appear here.
 */
export default function ClinicianRoute() {
  const router = useRouter();
  const { palette } = useTheme();

  const [queue, setQueue] = useState(DEMO_REVIEW_QUEUE);
  const [selectedId, setSelectedId] = useState<string | null>(DEMO_REVIEW_QUEUE[0]?.id ?? null);
  const [note, setNote] = useState('');
  const [justReleased, setJustReleased] = useState<string | null>(null);

  const selected = queue.find((item) => item.id === selectedId) ?? null;

  const release = () => {
    if (!selected) return;
    setJustReleased(selected.patientRef);
    setQueue((current) => current.filter((item) => item.id !== selected.id));
    setNote('');
    setSelectedId(null);
  };

  return (
    <ScreenContainer>
      <AppHeader
        showBack
        onBack={() => router.back()}
        title={CLINICIAN.title}
        right={<Badge label={CLINICIAN.badge} colors={palette.indeterminate} size="sm" />}
      />

      <FadeIn>
        <View
          style={[
            styles.notice,
            { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
          ]}
        >
          <Icon name="info" size={15} color={palette.inkMuted} />
          <AppText variant="caption" tone="muted" style={styles.noticeText}>
            {CLINICIAN.notice}
          </AppText>
        </View>
      </FadeIn>

      {justReleased ? (
        <FadeIn style={styles.released}>
          <View
            style={[
              styles.releasedRow,
              { backgroundColor: palette.within.bg, borderColor: palette.within.border },
            ]}
          >
            <Icon name="check-circle" size={16} color={palette.within.fg} />
            <AppText variant="label" color={palette.within.fg} style={styles.releasedText}>
              {justReleased} released to the patient
            </AppText>
            <TextButton label="Dismiss" onPress={() => setJustReleased(null)} />
          </View>
        </FadeIn>
      ) : null}

      {queue.length === 0 ? (
        <EmptyState icon="check-circle" title={CLINICIAN.emptyTitle} body={CLINICIAN.emptyBody} />
      ) : (
        <FadeIn delay={70} style={styles.section}>
          <AppText variant="title3" style={styles.sectionTitle}>
            {CLINICIAN.queueTitle}
          </AppText>

          <View style={styles.queue}>
            {queue.map((item) => {
              const active = item.id === selectedId;
              const colors = rangeStatusColors(palette, item.rangeStatus);
              const range = RANGE_STATUS[item.rangeStatus];

              return (
                <Touchable
                  key={item.id}
                  onPress={() => setSelectedId(active ? null : item.id)}
                  pressScale={0.995}
                  focusRadius={radius.lg}
                  style={[
                    styles.queueItem,
                    {
                      backgroundColor: palette.surface,
                      borderColor: active ? palette.accent : palette.border,
                      borderWidth: active ? 1.5 : StyleSheet.hairlineWidth,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${item.patientRef}, ${item.displayName}, ${formatValue(item.value)} ${item.unit}, ${range.label}, waiting ${item.waitingHours} hours.`}
                >
                  <View style={styles.queueHeader}>
                    <AppText variant="bodyStrong" numberOfLines={1} style={styles.queueRef}>
                      {item.patientRef}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {CLINICIAN.waiting(item.waitingHours)}
                    </AppText>
                  </View>

                  <View style={styles.queueBody}>
                    <View style={styles.queueValue}>
                      <AppText variant="title2" numeric>
                        {formatValue(item.value)}
                      </AppText>
                      <AppText variant="caption" tone="muted">
                        {item.unit}
                      </AppText>
                    </View>

                    <View style={[styles.queueStatus, { backgroundColor: colors.bg, borderColor: colors.border }]}>
                      <Icon name={range.icon} size={12} color={colors.fg} />
                      <AppText variant="label" color={colors.fg}>
                        {range.label}
                      </AppText>
                    </View>
                  </View>

                  <AppText variant="caption" tone="muted" numeric>
                    {item.displayName} · reference {item.referenceLabel} · collected{' '}
                    {formatRelative(item.collectedAt)}
                  </AppText>
                </Touchable>
              );
            })}
          </View>
        </FadeIn>
      )}

      {selected ? (
        <FadeIn style={styles.section}>
          <Card padding={5}>
            <AppText variant="title3" style={styles.reviewTitle}>
              Review {selected.patientRef}
            </AppText>

            <TextField
              label={CLINICIAN.noteLabel}
              placeholder={CLINICIAN.notePlaceholder}
              value={note}
              onChangeText={setNote}
              multiline
              hint="The patient sees this note alongside their result."
            />

            <View style={styles.releaseAction}>
              <PrimaryButton label={CLINICIAN.release} icon="send" onPress={release} />
            </View>
          </Card>
        </FadeIn>
      ) : null}

      <View style={styles.section} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
  released: {
    marginTop: space[4],
  },
  releasedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  releasedText: {
    flex: 1,
  },
  section: {
    marginTop: space[6],
  },
  sectionTitle: {
    marginBottom: space[3],
  },
  queue: {
    gap: space[3],
  },
  queueItem: {
    borderRadius: radius.lg,
    padding: space[4],
    gap: space[3],
  },
  queueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  queueRef: {
    flex: 1,
  },
  queueBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  queueValue: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space[1],
  },
  queueStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  reviewTitle: {
    marginBottom: space[4],
  },
  releaseAction: {
    marginTop: space[5],
  },
});
