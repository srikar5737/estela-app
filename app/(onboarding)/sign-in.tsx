import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { Badge } from '@/components/common/Badge';
import { PrimaryButton, TextButton } from '@/components/common/Button';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { TextField } from '@/components/common/TextField';
import { SIGN_IN } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

/**
 * Demonstration sign-in.
 *
 * The form validates and behaves like a real one, but no account is created and
 * nothing is sent anywhere — which the screen states outright rather than
 * implying otherwise. The biometric row is shown as a planned capability and is
 * explicitly disabled, so it can't be mistaken for working Face ID.
 */
export default function SignInRoute() {
  const router = useRouter();
  const { palette } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const submit = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = SIGN_IN.emailError;
    if (!password) next.password = SIGN_IN.passwordError;
    setErrors(next);

    if (Object.keys(next).length === 0) {
      router.replace(ROUTES.home);
    }
  };

  return (
    <ScreenContainer
      footer={
        <View style={styles.footer}>
          <PrimaryButton label={SIGN_IN.submit} onPress={submit} />
          <TextButton
            label={SIGN_IN.demoAction}
            centered
            onPress={() => router.replace(ROUTES.home)}
          />
        </View>
      }
    >
      <AppHeader showBack />

      <FadeIn>
        <View style={styles.intro}>
          <AppText variant="title1">{SIGN_IN.title}</AppText>
          <AppText variant="body" tone="secondary">
            {SIGN_IN.subtitle}
          </AppText>
        </View>
      </FadeIn>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FadeIn delay={70}>
          <View style={styles.form}>
            <TextField
              label={SIGN_IN.emailLabel}
              placeholder={SIGN_IN.emailPlaceholder}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
            />

            <TextField
              label={SIGN_IN.passwordLabel}
              placeholder={SIGN_IN.passwordPlaceholder}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
              }}
              error={errors.password}
              secureTextEntry
              autoCapitalize="none"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
          </View>
        </FadeIn>
      </KeyboardAvoidingView>

      <FadeIn delay={140}>
        {/* Shown as a future capability, and disabled — nothing here authenticates. */}
        <View
          style={[
            styles.biometric,
            { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
          ]}
        >
          <Icon name="smartphone" size={17} color={palette.inkMuted} />
          <AppText variant="bodyStrong" tone="muted" style={styles.biometricLabel}>
            {SIGN_IN.biometricLabel}
          </AppText>
          <Badge label={SIGN_IN.biometricBadge} colors={palette.indeterminate} size="sm" />
        </View>

        <AppText variant="caption" tone="muted" style={styles.notice}>
          {SIGN_IN.notice}
        </AppText>
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginTop: space[6],
    marginBottom: space[7],
    gap: space[2],
  },
  form: {
    gap: space[5],
  },
  biometric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: space[6],
  },
  biometricLabel: {
    flex: 1,
  },
  notice: {
    marginTop: space[4],
  },
  footer: {
    gap: space[2],
  },
});
