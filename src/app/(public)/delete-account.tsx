import { Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../../components/AppText';
import { t } from '../../i18n';
import { radius, spacing, typography } from '../../theme';
import { useTheme } from '../../theme/theme-context';

export default function DeleteAccountInfo() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: 'Delete Account' }} />

      <Text style={[styles.title, { color: colors.text }]}>
        How to Delete Your {t('app.name')} Account
      </Text>

      <Text style={[styles.updated, { color: colors.textMuted }]}>
        Last updated: Sat, 28 Nov 2026
      </Text>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        In compliance with Google Play and privacy regulations, {t('app.name')}
        provides a simple and permanent way to delete your account and all associated data.
      </Text>

      <View style={styles.section}>
        <Text style={[styles.heading, { color: colors.text }]}>
          Step-by-Step Instructions (In-App)
        </Text>

        <Text style={[styles.step, { color: colors.textSecondary }]}>
          1. Open the {t('app.name')} app and log in to your account.
        </Text>
        <Text style={[styles.step, { color: colors.textSecondary }]}>
          2. Tap the Settings tab in the bottom navigation bar.
        </Text>
        <Text style={[styles.step, { color: colors.textSecondary }]}>
          3. Scroll to the bottom and select Delete Account.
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

        <Text style={[styles.body, { color: colors.textSecondary }]}>
          If you have uninstalled the app or forgot your password, reset your password using the
          Forgot password link on the Log in screen, log in below, and then delete your account from
          Settings.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log in to delete account"
        onPress={() => router.push('/(auth)/login')}
        style={[styles.loginButton, { backgroundColor: colors.primary }]}
      >
        <Text style={[styles.loginButtonText, { color: colors.onPrimary }]}>
          Log In to Delete Account
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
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
  subtitle: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  heading: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.sm,
  },
  step: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginBottom: spacing.sm,
  },
  body: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginBottom: spacing.sm,
  },
  bullet: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    marginLeft: spacing.sm,
  },
  note: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.md,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  loginLink: {
    fontWeight: typography.fontWeight.bold,
    textDecorationLine: 'underline',
  },
  loginButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.medium,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  loginButtonText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semiBold,
  },
});
