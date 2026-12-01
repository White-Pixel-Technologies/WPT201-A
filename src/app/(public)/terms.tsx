import { Feather } from '@expo/vector-icons';
import { Link, Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../../components/AppText';
import { t } from '../../i18n';
import { useSession } from '../../lib/session';
import { controls, radius, spacing, typography } from '../../theme';
import { useTheme } from '../../theme/theme-context';

export default function TermsOfUse() {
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
      <Stack.Screen options={{ title: `${appName} Terms of Use` }} />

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

        <Text style={[styles.title, { color: colors.text }]}>{appName} Terms of Use</Text>

        <Text style={[styles.updated, { color: colors.textMuted }]}>
          Last updated: Sat, 28 Nov 2026
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>1. Agreement to Terms</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          By creating an account or using {appName}, you agree to these Terms of Use and our{' '}
          <Link href="/privacy" style={[styles.link, { color: colors.primary }]}>
            {t('welcome.consent.privacy')}
          </Link>
          . If you do not agree, please do not use the app.
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>2. Description of Service</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          {appName} is a manual-entry personal finance management tool designed to help you record,
          track, and review bank accounts, cash balances, credit card balances, and expenses. You
          are responsible for entering your own financial information. The service is provided for
          your personal, non-commercial management.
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
          {appName} is an informational and tracking utility. We do not provide financial,
          investment, legal, accounting, or tax advice. You are responsible for ensuring that all
          information you manually enter into {appName} is accurate and complete.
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
          warranties of any kind. To the maximum extent permitted by applicable law, {appName} and
          its operators shall not be liable for any indirect, incidental, or consequential damages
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
          style={[
            styles.draft,
            {
              color: colors.textSecondary,
              backgroundColor: colors.warningBackground,
            },
          ]}
        >
          These Terms of Use are a draft and are not final until approved by White Pixel
          Technologies (WPT). A lawyer must review these Terms before the service is launched.
        </Text>

        <Text style={[styles.footer, { color: colors.primary }]}>{appName}</Text>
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
  body: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.lg,
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: typography.fontWeight.bold,
  },
  draftHeading: {
    fontSize: typography.fontSize.appBar,
    lineHeight: typography.lineHeight.appBar,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  draft: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.md,
    padding: spacing.lg,
    borderRadius: radius.small,
  },
  footer: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
});
