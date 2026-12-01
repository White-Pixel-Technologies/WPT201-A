import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';
import PrivacyPolicyLink from '../../components/PrivacyPolicyLink';
import { t } from '../../i18n';
import { useSession } from '../../lib/session';
import { useNetworkStatus } from '../../lib/useNetworkStatus';
import { useTheme } from '../../theme/theme-context';
import { getPasswordChecks, validateSignup } from '../../lib/signupValidation';

export default function Signup() {
  const { signUp } = useSession();
  const { isOnline } = useNetworkStatus();
  const { colors } = useTheme();
  const submitting = useRef(false);
  const emailInput = useRef<TextInput>(null);
  const passwordInput = useRef<TextInput>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const passwordChecks = getPasswordChecks(password);

  async function handleSignup() {
    if (submitting.current) return;

    setMessage('');

    const validationIssue = validateSignup(name, email, password, isOnline);
    if (validationIssue) {
      setMessage(t(validationIssue.key, validationIssue.params));
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    submitting.current = true;
    setLoading(true);

    try {
      const error = await signUp(cleanEmail, password, cleanName);
      if (error) {
        setMessage(t('err.generic'));
        return;
      }

      router.replace({
        pathname: '/(auth)/check-email',
        params: { email: cleanEmail },
      });
    } catch {
      setMessage(t('err.generic'));
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('signup.title')}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('signup.subtitle')}</Text>

      {message ? (
        <Text
          style={[styles.error, { backgroundColor: colors.errorBackground, color: colors.error }]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {message}
        </Text>
      ) : null}

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder={t('onboarding.name.placeholder')}
        placeholderTextColor={colors.textMuted}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        autoComplete="name"
        maxLength={40}
        editable={!loading}
        returnKeyType="next"
        onSubmitEditing={() => emailInput.current?.focus()}
        accessibilityLabel={t('onboarding.name.label')}
      />

      <TextInput
        ref={emailInput}
        style={[
          styles.input,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder={t('forgot.email.placeholder')}
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        maxLength={254}
        editable={!loading}
        returnKeyType="next"
        onSubmitEditing={() => passwordInput.current?.focus()}
        accessibilityLabel={t('forgot.email.placeholder')}
      />

      <View
        style={[
          styles.passwordRow,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.border,
          },
        ]}
      >
        <TextInput
          ref={passwordInput}
          style={[styles.passwordInput, { color: colors.text }]}
          placeholder={t('login.password')}
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          maxLength={64}
          editable={!loading}
          returnKeyType="go"
          onSubmitEditing={handleSignup}
          accessibilityLabel={t('login.password')}
        />

        <Pressable
          onPress={() => setShowPassword((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={t(showPassword ? 'a11y.password.hide' : 'a11y.password.show')}
          disabled={loading}
        >
          <Text style={[styles.showText, { color: colors.primary }]}>
            {t(showPassword ? 'a11y.password.hide' : 'a11y.password.show')}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.checklist, { backgroundColor: colors.surfaceSecondary }]}>
        <Text style={[styles.checkTitle, { color: colors.text }]}>{t('reset.requirements')}</Text>
        <Text
          style={passwordChecks.hasLength ? { color: colors.success } : { color: colors.textMuted }}
        >
          {passwordChecks.hasLength ? '✓' : '○'} {t('reset.req.length')}
        </Text>
        <Text
          style={passwordChecks.hasLetter ? { color: colors.success } : { color: colors.textMuted }}
        >
          {passwordChecks.hasLetter ? '✓' : '○'} {t('reset.req.letter')}
        </Text>
        <Text
          style={passwordChecks.hasNumber ? { color: colors.success } : { color: colors.textMuted }}
        >
          {passwordChecks.hasNumber ? '✓' : '○'} {t('reset.req.number')}
        </Text>
        <Text
          style={
            passwordChecks.hasAllowedCharacters
              ? { color: colors.success }
              : { color: colors.textMuted }
          }
        >
          {passwordChecks.hasAllowedCharacters ? '✓' : '○'} {t('reset.req.chars')}
        </Text>
      </View>

      <Pressable
        style={[
          styles.button,
          { backgroundColor: colors.primary },
          (loading || !isOnline) && styles.disabled,
        ]}
        onPress={handleSignup}
        disabled={loading || !isOnline}
        accessibilityRole="button"
        accessibilityLabel={t('signup.submit')}
        accessibilityState={{ disabled: loading || !isOnline, busy: loading }}
      >
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
          {loading ? t('signup.loading') : t('signup.submit')}
        </Text>
      </Pressable>

      <Text style={[styles.footer, { color: colors.textMuted }]}>
        {t('signup.login.prompt')}{' '}
        <Link href="/(auth)/login" style={[styles.link, { color: colors.primary }]}>
          {t('login.submit')}
        </Link>
      </Text>

      <PrivacyPolicyLink />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  title: { fontSize: 30, fontWeight: '700' },
  subtitle: { fontSize: 15 },
  error: {
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 15,
    fontSize: 16,
  },
  showText: { fontWeight: '600' },
  checklist: {
    gap: 8,
    padding: 12,
    borderRadius: 10,
  },
  checkTitle: { fontWeight: '700' },
  button: {
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabled: { opacity: 0.5 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center' },
  link: { fontWeight: '600' },
});
