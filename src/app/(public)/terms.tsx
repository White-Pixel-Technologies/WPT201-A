import { Link, Stack } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import AppText from '../../components/AppText';
import { t } from '../../i18n';
import { radius, spacing, typography } from '../../theme';
import { useTheme } from '../../theme/theme-context';

export default function TermsOfUse() {
  const appName = t('about.appName');
  const { colors } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: `${appName} Terms of Use` }} />

      <AppText style={[styles.title, { color: colors.text }]}>{appName} Terms of Use</AppText>

      <AppText style={[styles.updated, { color: colors.textSecondary }]}>
        Last updated: Sat, 28 Nov 2026
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>1. Agreement to Terms</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        By creating an account or using {appName}, you agree to these Terms of Use and our Privacy
        Policy. If you do not agree, please do not use the app.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>2. Description of Service</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        {appName} is a manual-entry personal finance management tool designed to help you record,
        track, and review bank accounts, cash balances, credit card balances, and expenses. You are
        responsible for entering your own financial information. The service is provided for your
        personal, non-commercial management.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        3. User Account &amp; Security
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        You are responsible for maintaining the confidentiality of your login credentials and for
        all activities that occur under your account. You agree to notify us immediately of any
        unauthorized use of your account.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        4. Financial Information Disclaimer
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        {appName} is an informational and tracking utility. We do not provide financial, investment,
        legal, accounting, or tax advice. You are responsible for ensuring that all information you
        manually enter into {appName} is accurate and complete.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>5. Acceptable Use</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        You agree not to misuse {appName}, reverse engineer the application, attempt unauthorized
        access to our systems, or use the service for any unlawful activity.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>
        6. Account Termination and Deletion
      </AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        You may stop using {appName} at any time. To delete your account and all your data
        permanently, log in and go to Settings → Delete account. For more information, visit our{' '}
        <Link href="/delete-account" style={{ color: colors.primary }}>
          account deletion page
        </Link>
        . If you need assistance with account deletion, please contact us at
        contactus@whitepixeltechnologies.in. We reserve the right to suspend or terminate accounts
        that violate these Terms.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>7. Limitation of Liability</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        {appName} is provided on an &quot;as is&quot; and &quot;as available&quot; basis without
        warranties of any kind. To the maximum extent permitted by applicable law, {appName} and its
        operators shall not be liable for any indirect, incidental, or consequential damages
        resulting from your use of the app.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>8. Changes to Terms</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        We may modify these Terms at any time. We will provide notice of material changes by
        updating the &quot;Last updated&quot; date on this page.
      </AppText>

      <AppText style={[styles.heading, { color: colors.text }]}>9. Contact Us</AppText>
      <AppText style={[styles.body, { color: colors.textSecondary }]}>
        If you have any questions about these Terms of Use, please contact us at:
        {'\n\n'}
        contactus@whitepixeltechnologies.in
      </AppText>

      <AppText style={[styles.draftHeading, { color: colors.warning }]}>Draft Notice</AppText>
      <AppText
        style={[
          styles.draft,
          {
            color: colors.text,
            backgroundColor: colors.warningBackground,
          },
        ]}
      >
        These Terms of Use are a draft and are not final until approved by White Pixel Technologies
        (WPT). A lawyer must review these Terms before the service is launched.
      </AppText>

      <AppText style={[styles.footer, { color: colors.primary }]}>{appName}</AppText>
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
  draftHeading: {
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    fontFamily: typography.fontFamily.bold,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  draft: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.lg,
    padding: spacing.lg,
    borderRadius: radius.medium,
  },
  footer: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
});
