import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { EmailOtpType } from '@supabase/supabase-js';
import { useSession } from '../../lib/session';
import { supabase } from '../../lib/supabase';
import { useNetworkStatus } from '../../lib/useNetworkStatus';
import { clearAuthCallbackParameters } from '../../lib/authCallbackUrl';
import { getPasswordChecks } from '../../lib/signupValidation';
import { useTheme } from '../../theme/theme-context';
import { t } from '../../i18n';

type ResetStatus = 'checking' | 'ready' | 'invalid';

export default function ResetPassword() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    token_hash?: string | string[];
    token?: string | string[];
    type?: string | string[];
    error?: string | string[];
  }>();

  const { updatePassword } = useSession();
  const { isOnline } = useNetworkStatus();
  const { colors } = useTheme();

  const [status, setStatus] = useState<ResetStatus>('checking');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const submitting = useRef(false);

  const passwordChecks = getPasswordChecks(password);

  const isPasswordValid =
    passwordChecks.hasLength &&
    passwordChecks.hasLetter &&
    passwordChecks.hasNumber &&
    passwordChecks.hasAllowedCharacters;

  useEffect(() => {
    let active = true;

    async function checkSessionOrToken() {
      const hash = typeof window === 'undefined' ? '' : (window.location?.hash.substring(1) ?? '');
      const hashParams = new URLSearchParams(hash);
      clearAuthCallbackParameters();

      // 1. Direct query param error
      if (params.error) {
        if (active) {
          setStatus('invalid');
          setMessage(t('info.link.expired'));
        }
        return;
      }

      // 2. Hash params on web (Supabase implicit / recovery flow)
      if (hash) {
        if (hashParams.get('error')) {
          if (active) {
            setStatus('invalid');
            setMessage(t('info.link.expired'));
          }
          return;
        }

        const hashType = hashParams.get('type');
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        // Only accept if type is specifically recovery
        if (hashType === 'recovery' && accessToken && refreshToken) {
          try {
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (!sessionError && active) {
              setStatus('ready');
              return;
            }
          } catch {
            // continue
          }
        }
      }

      // 3. token_hash param (email recovery OTP verified by Supabase)
      const rawTokenHash = params.token_hash ?? params.token;
      const tokenHash = Array.isArray(rawTokenHash) ? rawTokenHash[0] : rawTokenHash;
      const rawType = params.type;
      const typeParam = Array.isArray(rawType) ? rawType[0] : rawType;

      if (tokenHash) {
        // Enforce recovery type if provided; reject unexpected types
        if (typeParam && typeParam !== 'recovery') {
          if (active) {
            setStatus('invalid');
            setMessage(t('info.link.expired'));
          }
          return;
        }

        const otpType: EmailOtpType = 'recovery';

        try {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: otpType,
          });

          if (!error && active) {
            setStatus('ready');
            return;
          }

          if (active) {
            setStatus('invalid');
            setMessage(t('info.link.expired'));
          }
        } catch {
          // Treat unexpected verification failures like an invalid recovery link.
          if (active) {
            setStatus('invalid');
            setMessage(t('info.link.expired'));
          }
        }
        return;
      }

      // 4. Do NOT accept generic existing sessions - only genuine recovery links
      if (active) {
        setStatus('invalid');
        setMessage(t('info.link.expired'));
      }
    }

    void checkSessionOrToken();

    return () => {
      active = false;
    };
  }, [params.token_hash, params.token, params.type, params.error]);

  async function handleUpdatePassword() {
    if (submitting.current) return;

    setMessage('');

    if (!isOnline) {
      setMessage(t('info.offline.save'));
      return;
    }

    if (!password || !confirmPassword) {
      setMessage(t('err.password.required'));
      return;
    }

    if (password !== confirmPassword) {
      setMessage(t('err.password.mismatch'));
      return;
    }
    if (!isPasswordValid) {
      setMessage(t('err.password.rule'));
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      // AUTH-23: updatePassword updates user and explicitly signs out all other sessions
      const error = await updatePassword(password);

      if (error) {
        setMessage(t('err.generic'));
        return;
      }

      // User goes to Home, or onboarding if unfinished
      router.replace('/');
    } catch {
      setMessage(t('err.generic'));
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('reset.title')}</Text>

      {message ? (
        <Text
          style={[styles.message, { backgroundColor: colors.errorBackground, color: colors.error }]}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {message}
        </Text>
      ) : null}

      {status === 'checking' && (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          accessibilityLabel={t('reset.checking')}
        />
      )}

      {status === 'ready' && (
        <>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBackground,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder={t('reset.new_password')}
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            maxLength={64}
            accessibilityLabel={t('reset.new_password')}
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
            placeholder={t('reset.confirm_password')}
            placeholderTextColor={colors.textMuted}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            maxLength={64}
            accessibilityLabel={t('reset.confirm_password')}
          />

          <View style={[styles.checklist, { backgroundColor: colors.surfaceSecondary }]}>
            <Text style={[styles.checkTitle, { color: colors.text }]}>
              {t('reset.requirements')}
            </Text>
            <Text
              style={
                passwordChecks.hasLength ? { color: colors.success } : { color: colors.textMuted }
              }
            >
              {passwordChecks.hasLength ? '\u2713' : '\u25CB'} {t('reset.req.length')}
            </Text>
            <Text
              style={
                passwordChecks.hasLetter ? { color: colors.success } : { color: colors.textMuted }
              }
            >
              {passwordChecks.hasLetter ? '\u2713' : '\u25CB'} {t('reset.req.letter')}
            </Text>
            <Text
              style={
                passwordChecks.hasNumber ? { color: colors.success } : { color: colors.textMuted }
              }
            >
              {passwordChecks.hasNumber ? '\u2713' : '\u25CB'} {t('reset.req.number')}
            </Text>
            <Text
              style={
                passwordChecks.hasAllowedCharacters
                  ? { color: colors.success }
                  : { color: colors.textMuted }
              }
            >
              {passwordChecks.hasAllowedCharacters ? '\u2713' : '\u25CB'} {t('reset.req.chars')}
            </Text>
          </View>

          <Pressable
            style={[
              styles.button,
              { backgroundColor: colors.primary },
              (!isOnline || loading) && styles.disabled,
            ]}
            onPress={handleUpdatePassword}
            disabled={!isOnline || loading}
            accessibilityRole="button"
            accessibilityState={{ disabled: !isOnline || loading, busy: loading }}
          >
            <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
              {loading ? t('reset.updating') : t('reset.update')}
            </Text>
          </Pressable>
        </>
      )}

      {status === 'invalid' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('reset.request_new')}
          onPress={() => router.replace('/(auth)/forgot-password')}
          style={[styles.button, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
            {t('reset.request_new')}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
  },
  checklist: {
    gap: 8,
    padding: 12,
    borderRadius: 10,
  },
  checkTitle: {
    fontWeight: '700',
  },
  button: {
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
