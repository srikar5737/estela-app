import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { AppText } from '@/components/common/AppText';
import { PrimaryButton, TextButton } from '@/components/common/Button';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { ONBOARDING } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/theme/brand';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

/**
 * Welcome. Says what the product does in three lines and gets out of the way —
 * there is no carousel, because nobody in a pitch or a user test wants to swipe
 * through four slides before seeing a result.
 *
 * The claims here are deliberately modest: it organises and explains results.
 * Nothing about speed, accuracy or diagnosis.
 */
export default function WelcomeRoute() {
  const router = useRouter();
  const { palette } = useTheme();

  return (
    <ScreenContainer
      footer={
        <View style={styles.footer}>
          <PrimaryButton
            label={ONBOARDING.primaryAction}
            icon="arrow-right"
            onPress={() => router.push(ROUTES.signIn)}
          />
          <TextButton
            label={ONBOARDING.secondaryAction}
            centered
            onPress={() => router.replace(ROUTES.home)}
          />
          <AppText variant="caption" tone="muted" align="center">
            Prototype · demonstration data only
          </AppText>
        </View>
      }
    >
      <LinearGradient
        colors={['rgba(232, 238, 255, 0.85)', 'rgba(245, 247, 250, 0)']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 0.8 }}
        style={styles.wash}
        pointerEvents="none"
      />

      <FadeIn>
        <View style={styles.brand}>
          <BrandLogo variant="wordmark" size="lg" />
        </View>
      </FadeIn>

      <FadeIn delay={80}>
        <AppText variant="title1" style={styles.headline}>
          {ONBOARDING.headline}
        </AppText>
        <AppText variant="body" tone="secondary" style={styles.subhead}>
          {ONBOARDING.subhead}
        </AppText>
      </FadeIn>

      <View style={styles.points}>
        {ONBOARDING.points.map((point, index) => (
          <FadeIn key={point.title} delay={160 + index * 70}>
            <View
              style={[
                styles.point,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={[styles.pointIcon, { backgroundColor: palette.brandSoft }]}>
                <Icon name={point.icon} size={17} color={palette.brand} />
              </View>
              <View style={styles.pointText}>
                <AppText variant="bodyStrong">{point.title}</AppText>
                <AppText variant="caption" tone="muted">
                  {point.body}
                </AppText>
              </View>
            </View>
          </FadeIn>
        ))}
      </View>

      <FadeIn delay={420}>
        <AppText variant="caption" tone="muted" style={styles.legal}>
          {BRAND.legal.prototypeNotice}
        </AppText>
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wash: {
    position: 'absolute',
    top: -80,
    right: -120,
    left: -120,
    height: 420,
  },
  brand: {
    marginTop: space[8],
    marginBottom: space[8],
  },
  headline: {
    marginBottom: space[3],
  },
  subhead: {
    maxWidth: 380,
  },
  points: {
    marginTop: space[7],
    gap: space[3],
  },
  point: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pointIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: {
    flex: 1,
    gap: 2,
  },
  legal: {
    marginTop: space[7],
  },
  footer: {
    gap: space[3],
  },
});
