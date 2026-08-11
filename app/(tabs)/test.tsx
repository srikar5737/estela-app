import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { TulipMark } from '@/components/brand/TulipMark';
import { AppText } from '@/components/common/AppText';
import { SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { TestStepItem } from '@/components/test/TestStepItem';
import { TEST } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_DEVICE } from '@/data/patient';
import { useResults } from '@/hooks/useResults';
import type { CategoryTone } from '@/theme/palette';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { IconName } from '@/types';

/** Visual treatment per step, in order. */
const STEP_STYLE: { icon: IconName; tone: CategoryTone }[] = [
  { icon: 'smartphone', tone: 'periwinkle' },
  { icon: 'droplet', tone: 'periwinkle' },
  { icon: 'activity', tone: 'peach' },
  { icon: 'check-circle', tone: 'mint' },
];

/**
 * The testing process, explained.
 *
 * This is instructional, not operational: it walks a patient through what will
 * happen, and says plainly that the prototype starts nothing and is not connected
 * to a device. If a sample happens to be in progress, the screen links to the
 * live view rather than duplicating it.
 */
export default function TestRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { inFlight } = useResults();

  return (
    <ScreenContainer clearsTabBar>
      <BrandHeader title={TEST.title} />

      <FadeIn>
        <View style={styles.intro}>
          <TulipMark size={44} color={palette.brand} />
          <AppText variant="title2" align="center" style={styles.heading}>
            {TEST.heading}
          </AppText>
          <AppText variant="body" tone="secondary" align="center" style={styles.subheading}>
            {TEST.subheading}
          </AppText>
        </View>
      </FadeIn>

      <FadeIn delay={70}>
        <Card padding={5}>
          {TEST.steps.map((step, index) => {
            const style = STEP_STYLE[index] ?? STEP_STYLE[0]!;
            return (
              <TestStepItem
                key={step.title}
                index={index + 1}
                icon={style.icon}
                tone={style.tone}
                title={step.title}
                body={step.body}
                last={index === TEST.steps.length - 1}
              />
            );
          })}
        </Card>
      </FadeIn>

      <FadeIn delay={130} style={styles.section}>
        <View
          style={[
            styles.device,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.deviceIcon, { backgroundColor: palette.brandSoft }]}>
            <Icon name="cpu" size={18} color={palette.brand} />
          </View>
          <View style={styles.deviceText}>
            <AppText variant="bodyStrong">{DEMO_DEVICE.model}</AppText>
            <AppText variant="caption" tone="muted">
              {DEMO_DEVICE.serial}
            </AppText>
          </View>
        </View>
      </FadeIn>

      {inFlight ? (
        <FadeIn delay={180} style={styles.section}>
          <SecondaryButton
            label={TEST.viewSample}
            icon="arrow-right"
            onPress={() => router.push(ROUTES.processing(inFlight.id))}
          />
        </FadeIn>
      ) : null}

      <FadeIn delay={220} style={styles.section}>
        <View
          style={[
            styles.notice,
            { backgroundColor: palette.indeterminate.bg, borderColor: palette.indeterminate.border },
          ]}
        >
          <Icon name="alert-circle" size={15} color={palette.indeterminate.fg} />
          <AppText variant="caption" color={palette.indeterminate.fg} style={styles.noticeText}>
            {TEST.notice}
          </AppText>
        </View>
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: {
    alignItems: 'center',
    gap: space[2],
    marginTop: space[6],
    marginBottom: space[6],
  },
  heading: {
    marginTop: space[3],
  },
  subheading: {
    maxWidth: 300,
  },
  section: {
    marginTop: space[5],
  },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  deviceIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceText: {
    flex: 1,
    gap: 1,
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
