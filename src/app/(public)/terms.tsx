import { Feather } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../../components/AppText';
import { t } from '../../i18n';
import { useTheme } from '../../theme/theme-context';

export default function TermsOfUse() {
  const appName = t('app.name');
  const { colors } = useTheme();

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
    >
      <Stack.Screen options={{ title: `${appName} Terms of Use` }} />

      <Text style={[styles.title, { color: colors.text }]}>{appName} Terms of Use</Text>

      <Text style={[styles.updated, { color: colors.textMuted }]}>
        Last updated: Sat, 28 Nov 2026
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>1. Agreement to Terms</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        By creating an account or using {appName}, you agree to these Terms of Use and our Privacy
        Policy. If you do not agree, please do not use the app.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>2. Description of Service</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        {appName} is a manual-entry personal finance management tool designed to help you record,
        track, and review bank accounts, cash balances, credit card balances, and expenses. You are
        responsible for entering your own financial information. The service is provided for your
        personal, non-commercial management.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>3. User Account &amp; Security</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        You are responsible for maintaining the confidentiality of your login credentials and for
        all activities that occur under your account. You agree to notify us immediately of any
        unauthorized use of your account.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>
        4. Financial Information Disclaimer
      </Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        {appName} is an informational and tracking utility. We do not provide financial, investment,
        legal, accounting, or tax advice. You are responsible for ensuring that all information you
        manually enter into {appName} is accurate and complete.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>5. Acceptable Use</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        You agree not to misuse {appName}, reverse engineer the application, attempt unauthorized
        access to our systems, or use the service for any unlawful activity.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>
        6. Account Termination and Deletion
      </Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        You may stop using {appName} at any time. To delete your account and all your data
        permanently, log in and go to Settings → Delete account. For more information, visit our{' '}
        <Link href="/delete-account" style={[styles.link, { color: colors.primary }]}>
          account deletion page
        </Link>
        . If you need assistance with account deletion, please contact us at
        contactus@whitepixeltechnologies.in. We reserve the right to suspend or terminate accounts
        that violate these Terms.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>7. Limitation of Liability</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        {appName} is provided on an &quot;as is&quot; and &quot;as available&quot; basis without
        warranties of any kind. To the maximum extent permitted by applicable law, {appName} and its
        operators shall not be liable for any indirect, incidental, or consequential damages
        resulting from your use of the app.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>8. Changes to Terms</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        We may modify these Terms at any time. We will provide notice of material changes by
        updating the &quot;Last updated&quot; date on this page.
      </Text>

      <Text style={[styles.heading, { color: colors.text }]}>9. Contact Us</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        If you have any questions about these Terms of Use, please contact us at:
        {'\n\n'}
        contactus@whitepixeltechnologies.in
      </Text>

      <Text style={[styles.draftHeading, { color: colors.warning }]}>Draft Notice</Text>
      <Text
        style={[styles.draft, { backgroundColor: colors.warningBackground, color: colors.text }]}
      >
        These Terms of Use are a draft and are not final until approved by White Pixel Technologies
        (WPT). A lawyer must review these Terms before the service is launched.
      </Text>

      <Text style={[styles.footer, { color: colors.primary }]}>{appName}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    padding: 24,
    paddingBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  updated: {
    marginBottom: 24,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 22,
    marginBottom: 8,
  },
  body: {
    fontSize: 15,
    lineHeight: 24,
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: typography.fontWeight.bold,
  },
  draftHeading: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 8,
  },
  draft: {
    fontSize: 14,
    lineHeight: 23,
    padding: 12,
    borderRadius: 8,
  },
  footer: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 32,
    textAlign: 'center',
  },
});
