import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { Badge } from '@/components/common/Badge';
import { SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { ListRow } from '@/components/common/ListRow';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SectionHeader } from '@/components/common/SectionHeader';
import { PROFILE, SETTINGS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_DEVICE } from '@/data/patient';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { BRAND } from '@/theme/brand';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { NotificationPreferences } from '@/types';

const NOTIFICATION_ROWS: { key: keyof NotificationPreferences; label: string }[] = [
  { key: 'resultReady', label: PROFILE.notificationRows.resultReady },
  { key: 'clinicianReview', label: PROFILE.notificationRows.clinicianReview },
  { key: 'clinicianNotes', label: PROFILE.notificationRows.clinicianNotes },
];

/**
 * Settings.
 *
 * There is no Appearance section: the app has one designed appearance, and a
 * selector with a single option is noise. Reduce-motion is shown as a read-only
 * reflection of the OS setting, because that is where it is actually controlled.
 */
export default function SettingsRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { patient, notificationPreferences, toggleNotificationPreference } = useDemoData();
  const reducedMotion = useReducedMotion();

  return (
    <ScreenContainer>
      <BrandHeader title={SETTINGS.title} showBack hideNotifications />

      <FadeIn style={styles.section}>
        <SectionHeader title={SETTINGS.sections.account} />
        <Card padding={4}>
          <ListRow
            title="Name"
            right={<Value text={`${patient.firstName} ${patient.lastName}`} />}
            showChevron={false}
          />
          <ListRow title="Email" right={<Value text={patient.email} />} showChevron={false} />
          <ListRow
            title="Record number"
            right={<Value text={patient.recordNumber} />}
            showChevron={false}
            last
          />
        </Card>
      </FadeIn>

      <FadeIn delay={60} style={styles.section}>
        <SectionHeader title={SETTINGS.sections.notifications} />
        <Card padding={4}>
          {NOTIFICATION_ROWS.map((row, index) => (
            <ListRow
              key={row.key}
              title={row.label}
              showChevron={false}
              last={index === NOTIFICATION_ROWS.length - 1}
              right={
                <Switch
                  value={notificationPreferences[row.key]}
                  onValueChange={() => toggleNotificationPreference(row.key)}
                  trackColor={{ false: palette.surfaceMuted, true: palette.brand }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel={row.label}
                />
              }
            />
          ))}
        </Card>
      </FadeIn>

      <FadeIn delay={110} style={styles.section}>
        <SectionHeader title={SETTINGS.sections.privacy} />
        <Card padding={4}>
          <ListRow
            icon="shield"
            title={PROFILE.privacyTitle}
            subtitle={PROFILE.privacyBody}
            showChevron={false}
          />
          {/* Shown as a future capability, and disabled — nothing authenticates. */}
          <ListRow
            icon="smartphone"
            title={SETTINGS.biometric}
            subtitle={SETTINGS.biometricDetail}
            right={<Badge label={SETTINGS.biometricBadge} colors={palette.indeterminate} size="sm" />}
            showChevron={false}
            last
          />
        </Card>
      </FadeIn>

      <FadeIn delay={160} style={styles.section}>
        <SectionHeader title={SETTINGS.sections.accessibility} />
        <Card padding={4}>
          <ListRow
            icon="eye"
            title={SETTINGS.reduceMotion}
            subtitle={SETTINGS.reduceMotionDetail}
            right={
              <AppText variant="caption" tone="muted">
                {reducedMotion ? 'On' : 'Off'}
              </AppText>
            }
            showChevron={false}
            last
          />
        </Card>
      </FadeIn>

      <FadeIn delay={210} style={styles.section}>
        <SectionHeader title={SETTINGS.sections.medical} />
        <Card padding={4}>
          <ListRow
            icon="file-text"
            title={PROFILE.legalTitle}
            subtitle={PROFILE.legalBody}
            showChevron={false}
            last
          />
        </Card>
      </FadeIn>

      <FadeIn delay={250} style={styles.section}>
        <SectionHeader title={SETTINGS.sections.about} />
        <Card padding={4}>
          <ListRow
            title={SETTINGS.aboutVersion}
            right={<Value text={Constants.expoConfig?.version ?? '—'} />}
            showChevron={false}
          />
          <ListRow
            title={SETTINGS.aboutDevice}
            right={<Value text={DEMO_DEVICE.serial} />}
            showChevron={false}
          />
          <ListRow
            icon="mail"
            title={PROFILE.helpTitle}
            subtitle={PROFILE.helpBody}
            showChevron={false}
            last
          />
        </Card>
      </FadeIn>

      <View style={styles.section}>
        <SecondaryButton
          label={SETTINGS.exit}
          icon="log-out"
          onPress={() => router.replace(ROUTES.welcome)}
        />
        <AppText variant="caption" tone="muted" align="center" style={styles.copyright}>
          {BRAND.legal.copyright}
        </AppText>
      </View>
    </ScreenContainer>
  );
}

function Value({ text }: { text: string }) {
  return (
    <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.value}>
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: space[6],
  },
  value: {
    maxWidth: 180,
  },
  copyright: {
    marginTop: space[4],
  },
});
