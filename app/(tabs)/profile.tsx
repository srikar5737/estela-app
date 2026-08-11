import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { BrandMark } from '@/components/brand/BrandMark';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ListRow } from '@/components/common/ListRow';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { Touchable } from '@/components/common/Touchable';
import { PROFILE } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_DEVICE } from '@/data/patient';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useDemoData } from '@/hooks/DemoDataProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

/**
 * Profile.
 *
 * Every row goes somewhere real — the brief is explicit that a chevron which does
 * nothing is worse than no row at all.
 */
export default function ProfileRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { patient } = useDemoData();
  const { appointments } = useAppointments();

  const upcoming = appointments.filter((item) => item.status === 'confirmed').length;

  return (
    <ScreenContainer clearsTabBar>
      <BrandHeader />

      <FadeIn>
        <AppText variant="title1" style={styles.title}>
          {PROFILE.title}
        </AppText>

        <Touchable
          onPress={() => router.push(ROUTES.settings)}
          pressScale={0.99}
          focusRadius={radius.xl}
          style={[styles.identity, { backgroundColor: palette.surface, borderColor: palette.border }]}
          accessibilityRole="button"
          accessibilityLabel={`${patient.firstName} ${patient.lastName}, ${patient.email}`}
          accessibilityHint="Opens settings"
        >
          <BrandMark size={52} initial={patient.firstName} />
          <View style={styles.identityText}>
            <AppText variant="title3" numberOfLines={1}>
              {patient.firstName} {patient.lastName}
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {patient.email}
            </AppText>
          </View>
          <Icon name="chevron-right" size={20} color={palette.inkMuted} />
        </Touchable>
      </FadeIn>

      <FadeIn delay={70} style={styles.section}>
        <Card padding={4}>
          <ListRow
            icon="file-text"
            title={PROFILE.rows.results}
            onPress={() => router.push(ROUTES.history)}
          />
          <ListRow
            icon="calendar"
            title={PROFILE.rows.appointments}
            right={
              upcoming > 0 ? (
                <AppText variant="caption" tone="muted" numeric>
                  {upcoming} upcoming
                </AppText>
              ) : undefined
            }
            onPress={() => router.push(ROUTES.appointments)}
          />
          <ListRow
            icon="map-pin"
            title={PROFILE.rows.findLocation}
            onPress={() => router.push(ROUTES.locations)}
          />
          <ListRow
            icon="cpu"
            title={PROFILE.rows.device}
            right={
              <AppText variant="caption" tone="muted">
                {DEMO_DEVICE.serial}
              </AppText>
            }
            onPress={() => router.push(ROUTES.test)}
          />
          <ListRow
            icon="settings"
            title={PROFILE.rows.settings}
            onPress={() => router.push(ROUTES.settings)}
          />
          <ListRow
            icon="help-circle"
            title={PROFILE.rows.help}
            subtitle={PROFILE.helpBody}
            onPress={() => router.push(ROUTES.settings)}
            last
          />
        </Card>
      </FadeIn>

      <FadeIn delay={120} style={styles.section}>
        <Card padding={4}>
          <ListRow
            icon="clipboard"
            title={PROFILE.rows.clinician}
            subtitle={PROFILE.clinicianDemoBody}
            onPress={() => router.push(ROUTES.clinician)}
            last
          />
        </Card>
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: space[4],
    marginBottom: space[5],
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[4],
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  section: {
    marginTop: space[5],
  },
});
