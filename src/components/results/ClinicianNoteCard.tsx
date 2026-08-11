import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/AppText';
import { Icon } from '@/components/common/Icon';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { Reviewer } from '@/types';
import { formatDate } from '@/utils/date';

export interface ClinicianNoteCardProps {
  note?: string;
  reviewer?: Reviewer;
  reviewedAt?: string;
}

/**
 * The clinician's note, attributed to whoever wrote it.
 *
 * Handles the common case of there being no note: an absent note is not an
 * error, and saying so plainly is better than an empty card.
 */
export function ClinicianNoteCard({ note, reviewer, reviewedAt }: ClinicianNoteCardProps) {
  const { palette } = useTheme();

  if (!note) {
    return (
      <View
        style={[
          styles.empty,
          { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
        ]}
      >
        <Icon name="message-square" size={15} color={palette.inkMuted} />
        <AppText variant="caption" tone="muted" style={styles.emptyText}>
          No note was added to this result.
        </AppText>
      </View>
    );
  }

  const initials = reviewer
    ? reviewer.name
        .replace(/^Dr\.?\s+/i, '')
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : null;

  return (
    <View style={[styles.card, { backgroundColor: palette.brandSoft, borderColor: palette.border }]}>
      <View style={styles.header}>
        {initials ? (
          <View style={[styles.avatar, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <AppText variant="label" tone="brand">
              {initials}
            </AppText>
          </View>
        ) : null}

        <View style={styles.attribution}>
          {reviewer ? (
            <>
              <AppText variant="bodyStrong" numberOfLines={1}>
                {reviewer.name}
              </AppText>
              <AppText variant="caption" tone="muted" numberOfLines={2}>
                {reviewer.role}
                {reviewedAt ? ` · ${formatDate(reviewedAt)}` : ''}
              </AppText>
            </>
          ) : (
            <AppText variant="bodyStrong">Clinician note</AppText>
          )}
        </View>
      </View>

      <AppText variant="body" tone="secondary" style={styles.note}>
        {note}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attribution: {
    flex: 1,
    gap: 1,
  },
  note: {
    marginTop: space[3],
  },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  emptyText: {
    flex: 1,
  },
});
