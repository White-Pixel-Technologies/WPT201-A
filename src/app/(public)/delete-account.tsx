import { Feather } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../../components/AppText';
import { t } from '../../i18n';
import { nextOnboardingHref } from '../../lib/routing';
import { ONBOARDING_DONE, useSession } from '../../lib/session';
import { controls, radius, spacing, typography } from '../../theme';
import { useTheme } from '../../theme/theme-context';

export default function DeleteAccountInfo() {
  const router = useRouter();
  const { colors } = useTheme();
  const { ready, isLoggedIn, onboardingStep } = useSession();

  const appName = t('app.name');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(isLoggedIn ? '/(tabs)/settings' : '/(auth)/welcome');
    }
  };

  const handlePrimaryAction = () => {
    if (!ready) return;
    if (isLoggedIn) {
      if (onboardingStep >= ONBOARDING_DONE) {
        router.push('/(tabs)/settings');
      } else {
        router.push(nextOnboardingHref(onboardingStep));
      }
      return;
    }
    router.push('/(auth)/login');
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: 'Delete Account' }} />

      <View style={styles.content}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('a11y.back')}
          onPress={handleBack}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={20} color={colors.text} />
          <Text style={[styles.backText, { color: colors.text }]}>{t('a11y.back')}</Text>
        </Pressable>

        <Text style={[styles.title, { color: colors.text }]}>
          How to Delete Your {appName} Account
        </Text>

        <Text style={[styles.updated, { color: colors.textMuted }]}>
          Last updated: Sat, 28 Nov 2026
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          In compliance with Google Play and privacy regulations, {appName} provides a simple and
          permanent way to delete your account and all associated data.
        </Text>

        <View style={styles.section}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Step-by-Step Instructions (In-App)
          </Text>

          <Text style={[styles.step, { color: colors.textSecondary }]}>
            1. Open the {appName} app and log in to your account.
          </Text>

          <Text style={[styles.step, { color: colors.textSecondary }]}>
            2. Tap the <Text style={[styles.bold, { color: colors.text }]}>Settings</Text> tab in
            the bottom navigation bar.
          </Text>

          <Text style={[styles.step, { color: colors.textSecondary }]}>
            3. Scroll to the bottom and select{' '}
            <Text style={[styles.bold, { color: colors.text }]}>Delete Account</Text>.
          </Text>

          <Text style={[styles.step, { color: colors.textSecondary }]}>
            4. Review the confirmation prompt and confirm permanent deletion.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.heading, { color: colors.text }]}>What Data is Deleted?</Text>

          <Text style={[styles.body, { color: colors.textSecondary }]}>
            When you delete your account, all of your data is permanently removed from our database,
            including:
          </Text>

          <Text style={[styles.bullet, { color: colors.textSecondary }]}>
            • Your user profile, name, and email address
          </Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>
            • All financial sources (bank accounts, cash, credit cards)
          </Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>
            • All transaction records and expense history
          </Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>
            • All custom categories, tags, and preferences
          </Text>

          <Text style={[styles.note, { color: colors.error }]}>
            This action is permanent and cannot be undone. We do not retain any copies of your
            financial data after account deletion.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.heading, { color: colors.text }]}>Cannot Access the App?</Text>

          {isLoggedIn ? (
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              You are currently logged in. Go to{' '}
              <Link href="/(tabs)/settings" style={[styles.loginLink, { color: colors.primary }]}>
                {t('nav.settings')}
              </Link>{' '}
              in the app, or contact us at contactus@whitepixeltechnologies.in for assistance.
            </Text>
          ) : (
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              If you have uninstalled the app or forgot your password, reset your password using the{' '}
              <Link
                href="/(auth)/forgot-password"
                style={[styles.loginLink, { color: colors.primary }]}
              >
                {t('login.forgot')}
              </Link>{' '}
              link or sign in on the{' '}
              <Link href="/(auth)/login" style={[styles.loginLink, { color: colors.primary }]}>
                {t('login.submit')}
              </Link>{' '}
              screen, and then delete your account from Settings.
            </Text>
          )}

          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Read our{' '}
            <Link href="/privacy" style={[styles.loginLink, { color: colors.primary }]}>
              {t('welcome.consent.privacy')}
            </Link>{' '}
            for more details on data retention and deletion.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isLoggedIn ? t('nav.settings') : 'Log in to delete account'}
          accessibilityState={{ disabled: !ready, busy: !ready }}
          disabled={!ready}
          onPress={handlePrimaryAction}
          style={[
            styles.loginButton,
            { backgroundColor: colors.primary },
            !ready && styles.disabledButton,
          ]}
        >
          {!ready ? (
            <ActivityIndicator color={colors.onPrimary} size="small" />
          ) : (
            <Text style={[styles.loginButtonText, { color: colors.onPrimary }]}>
              {isLoggedIn
                ? onboardingStep >= ONBOARDING_DONE
                  ? t('nav.settings')
                  : t('onboarding.continue')
                : 'Log In to Delete Account'}
            </Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    minHeight: controls.minTap,
    marginBottom: spacing.sm,
  },
  backText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semiBold,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.sm,
  },
  updated: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    marginBottom: spacing.lg,
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  heading: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.sm,
  },
  step: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.lg,
    marginBottom: spacing.xs,
  },
  bold: {
    fontWeight: typography.fontWeight.semiBold,
  },
  body: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginBottom: spacing.sm,
  },
  bullet: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.md,
    marginLeft: spacing.sm,
  },
  note: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  loginLink: {
    fontWeight: typography.fontWeight.bold,
    textDecorationLine: 'underline',
  },
  loginButton: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.medium,
    minHeight: controls.minTap,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  disabledButton: {
    opacity: 0.5,
  },
  loginButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semiBold,
  },
});
