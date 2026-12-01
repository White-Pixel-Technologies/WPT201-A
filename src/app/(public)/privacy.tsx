import { Feather } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../../components/AppText';
import { t } from '../../i18n';
import { useSession } from '../../lib/session';
import { controls, spacing, typography } from '../../theme';
import { useTheme } from '../../theme/theme-context';

export default function PrivacyPolicy() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isLoggedIn } = useSession();

  const appName = t('app.name');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(isLoggedIn ? '/(tabs)/home' : '/(auth)/welcome');
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: t('welcome.consent.privacy') }} />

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
          {appName} {t('welcome.consent.privacy')}
        </Text>
        <Text style={[styles.updated, { color: colors.textMuted }]}>
          Last updated: Sat, 28 Nov 2026
        </Text>

        <Text style={[styles.body, { color: colors.textSecondary }]}>
          This Privacy Policy explains what information {appName} collects, how it is stored, and
          how you can manage or delete your information.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>1. Information We Collect</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          When you create an account, we collect your name, email address and password. Your
          password is stored in a protected form.
          {'\n\n'}
          You can also enter financial information such as sources, transactions, transfers and
          tags. We collect app settings such as currency, theme and reminder times. Some settings,
          such as app lock, stay only on your phone.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>2. Where Your Data Is Stored</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Your account information and financial entries are stored securely using Supabase in the
          Mumbai region of India.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>
          3. Who Can See Your Information
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Only you can see your financial entries. Your personal information and financial data are
          not shared with other users or used for advertising.
          {'\n\n'}
          WPT counts only overall numbers, never looks at or shares anyone&apos;s amounts or
          descriptions, and never sells data.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>4. Services We Use</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          We use the following services to operate the app:
          {'\n\n'}• Supabase: Handles account login and database storage.
          {'\n'}• Cloudflare Pages: Shows the website version of the app. It does not store your
          financial entries.
          {'\n'}• Migadu: Sends email verification and password reset emails using only your email
          address.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>5. Sign-in Method</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          You can sign in using your email address and password only. Google and Apple sign-in are
          not available in this version.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>6. How Long We Keep Your Data</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          We keep your account information and financial entries until you delete your account.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>7. What the App Does Not Do</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          The app never reads your SMS messages or notifications. It never moves money or makes
          payments. It does not show advertisements or use tracking tools.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>8. Permissions</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          The app asks for only the following permissions when needed:
          {'\n\n'}• Notifications: Requested only when you turn on a reminder.
          {'\n'}• Face ID or fingerprint: Used only when you turn on app lock.
          {'\n\n'}
          No SMS, contacts, location, camera, storage or phone permissions are requested.
          {'\n\n'}
          Internet access is used to connect to the service. The app checks whether it is online,
          restores reminders after a restart and may use vibration. These background activities do
          not require additional permissions. The website does not ask for permissions.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>9. How to Delete Your Account</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          You can permanently delete your account from the app:
          {'\n\n'}
          1. Open the app and go to Settings.
          {'\n'}
          2. Select Delete Account.
          {'\n'}
          3. Follow the instructions and confirm deletion.
          {'\n\n'}
          Account deletion is permanent. Your account and associated entries will be deleted. You
          can also visit the{' '}
          <Link href="/delete-account" style={[styles.link, { color: colors.primary }]}>
            Delete Account page
          </Link>{' '}
          for instructions.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>
          10. Privacy Complaints and Contact
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          If you have any questions or privacy complaints, contact us at:
          {'\n\n'}
          contactus@whitepixeltechnologies.in
        </Text>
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
    marginBottom: spacing.xl,
  },
  heading: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: typography.fontWeight.semiBold,
  },
  body: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.lg,
  },
});
