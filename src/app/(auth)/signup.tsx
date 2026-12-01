import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useNetworkStatus } from '../../lib/useNetworkStatus';
import { useTheme } from '../../theme/theme-context';
import OfflineBanner from '../../components/ui/OfflineBanner';
import { VERIFY_REDIRECT_URL } from '../../constants/urls';
import { t } from '../../i18n';

export default function Signup() {
  const router = useRouter();
  const { isOnline } = useNetworkStatus();
  const { colors } = useTheme();
  const submitting = useRef(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const hasLength = password.length >= 8 && password.length <= 64;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  // AUTH-03, EC-AUTH-10: spaces are allowed in passwords (\x20 to \x7E)
  const validCharacters = /^[\x20-\x7E]+$/.test(password);

  const validPassword = hasLength && hasLetter && hasNumber && validCharacters;

  async function handleSignup() {
    if (submitting.current) return;

    setMessage('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!isOnline) {
      setMessage(t('info.offline.save'));
      return;
    }

    if (!cleanName || !cleanEmail || !password) {
      setMessage(t('err.required'));
      return;
    }

    if (cleanName.length > 40) {
      setMessage(t('signup.name_max'));
      return;
    }

    if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage(t('err.email.invalid'));
      return;
    }

    if (!validCharacters) {
      setMessage(t('err.password.chars'));
      return;
    }

    if (!validPassword) {
      setMessage(t('err.password.rule'));
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: VERIFY_REDIRECT_URL,
        },
      });

      if (error) {
        setMessage(t('err.generic'));
        return;
      }

      // Pass the exact entered email to the verification screen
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
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
      keyboardShouldPersistTaps="handled"
    >
      <OfflineBanner visible={!isOnline} />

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
        placeholder={t('field.full_name')}
        placeholderTextColor={colors.textMuted}
        value={name}
        onChangeText={setName}
        editable={!loading}
        autoCapitalize="words"
        autoComplete="name"
        maxLength={40}
        accessibilityLabel={t('field.full_name')}
      />

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder={t('field.email')}
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        editable={!loading}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        maxLength={254}
        accessibilityLabel={t('field.email')}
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
          style={[styles.passwordInput, { color: colors.text }]}
          placeholder={t('field.password')}
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          editable={!loading}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          maxLength={64}
          returnKeyType="go"
          onSubmitEditing={handleSignup}
          accessibilityLabel={t('field.password')}
        />

        <Pressable
          onPress={() => setShowPassword((prev) => !prev)}
          style={styles.showButton}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? t('a11y.password.hide') : t('a11y.password.show')}
        >
          <Text style={[styles.showText, { color: colors.primary }]}>
            {showPassword ? t('a11y.password.hide_short') : t('a11y.password.show_short')}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.checklist, { backgroundColor: colors.surfaceSecondary }]}>
        <Text style={[styles.checkTitle, { color: colors.text }]}>{t('reset.requirements')}</Text>
        <Text style={hasLength ? { color: colors.success } : { color: colors.textMuted }}>
          {hasLength ? '✓' : '○'} {t('password.rule.length')}
        </Text>
        <Text style={hasLetter ? { color: colors.success } : { color: colors.textMuted }}>
          {hasLetter ? '✓' : '○'} {t('password.rule.letter')}
        </Text>
        <Text style={hasNumber ? { color: colors.success } : { color: colors.textMuted }}>
          {hasNumber ? '✓' : '○'} {t('password.rule.number')}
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
        accessibilityState={{ disabled: loading || !isOnline, busy: loading }}
      >
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
          {loading ? t('signup.submitting') : t('signup.submit')}
        </Text>
      </Pressable>

      <Text style={[styles.footer, { color: colors.textMuted }]}>
        {t('signup.has_account')}{' '}
        <Link href="/(auth)/login" style={[styles.link, { color: colors.primary }]}>
          {t('login.submit')}
        </Link>
      </Text>

      <View style={styles.legal}>
        <Link href="/(public)/terms" style={[styles.link, { color: colors.primary }]}>
          {t('welcome.consent.terms')}
        </Link>
        <Text style={[styles.footer, { color: colors.textMuted }]}> · </Text>
        <Link href="/(public)/privacy" style={[styles.link, { color: colors.primary }]}>
          {t('welcome.consent.privacy')}
        </Link>
      </View>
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
    paddingVertical: 15,
    fontSize: 16,
  },
  showButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingLeft: 12,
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
  link: { fontWeight: '600', textDecorationLine: 'underline' },
  legal: { flexDirection: 'row', justifyContent: 'center' },
});
