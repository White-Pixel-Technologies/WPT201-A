import { Link, Stack } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import AppText from '../../components/AppText';
import { t } from '../../i18n';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../theme/theme-context';

export default function PrivacyPolicy() {
  const { colors } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: 'Privacy Policy' }} />

      <AppText style={[styles.title, { color: colors.text }]}>
        {t('about.appName')} Privacy Policy
      </AppText>

      <AppText style={[styles.updated, { color: colors.textSecondary }]}>
        Last updated: Sat, 28 Nov 2026
      </AppText>

      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        This Privacy Policy explains what information {t('about.appName')} collects, how it is
        stored, and how you can manage or delete your information.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>1. Information We Collect</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        When you create an account, we collect your name, email address and password. Your password
        is stored in a protected form.
        {'\n\n'}
        You can also enter financial information such as sources, transactions, transfers and tags.
        We collect app settings such as currency, theme and reminder times. Some settings, such as
        app lock, stay only on your phone.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        2. Where Your Data Is Stored
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        Your account information and financial entries are stored securely using Supabase in the
        Mumbai region of India.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        3. Who Can See Your Information
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        Only you can see your financial entries. Your personal information and financial data are
        not shared with other users or used for advertising.
        {'\n\n'}
        WPT counts only overall numbers, never looks at or shares anyone&apos;s amounts or
        descriptions, and never sells data.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>4. Services We Use</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        We use the following services to operate the app:
        {'\n\n'}• Supabase: Handles account login and database storage.
        {'\n'}• Cloudflare Pages: Shows the website version of the app. It does not store your
        financial entries.
        {'\n'}• Migadu: Sends email verification and password reset emails using only your email
        address.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>5. Sign-in Method</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        You can sign in using your email address and password only. Google and Apple sign-in are not
        available in this version.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        6. How Long We Keep Your Data
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        We keep your account information and financial entries until you delete your account.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        7. What the App Does Not Do
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        The app never reads your SMS messages or notifications. It never moves money or makes
        payments. It does not show advertisements or use tracking tools.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>8. Permissions</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        The app asks for only the following permissions when needed:
        {'\n\n'}• Notifications: Requested only when you turn on a reminder.
        {'\n'}• Face ID or fingerprint: Used only when you turn on app lock.
        {'\n\n'}
        No SMS, contacts, location, camera, storage or phone permissions are requested.
        {'\n\n'}
        Internet access is used to connect to the service. The app checks whether it is online,
        restores reminders after a restart and may use vibration. These background activities do not
        require additional permissions. The website does not ask for permissions.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        9. How to Delete Your Account
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        You can permanently delete your account from the app:
        {'\n\n'}
        1. Open the app and go to Settings.
        {'\n'}
        2. Select Delete Account.
        {'\n'}
        3. Follow the instructions and confirm deletion.
        {'\n\n'}
        Account deletion is permanent. Your account and associated entries will be deleted. You can
        also visit the{' '}
        <Link href="/delete-account" style={{ color: colors.primary }}>
          Delete Account page
        </Link>{' '}
        for instructions.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        10. Privacy Complaints and Contact
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        If you have any questions or privacy complaints, contact us at:
        {'\n\n'}
        contactus@whitepixeltechnologies.in
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.sm,
  },
  updated: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.lg,
  },
  heading: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    fontFamily: typography.fontFamily.bold,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  body: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginBottom: spacing.sm,
  },
});
