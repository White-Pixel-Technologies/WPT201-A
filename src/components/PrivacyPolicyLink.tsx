import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { t } from '../i18n';
import { useTheme } from '../theme/theme-context';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export default function PrivacyPolicyLink() {
  const { colors } = useTheme();

  return (
    <Text style={[styles.text, { color: colors.textMuted }]}>
      {t('welcome.consent.prefix')}{' '}
      <Link href="/terms" style={[styles.link, { color: colors.primary }]}>
        {t('welcome.consent.terms')}
      </Link>{' '}
      {t('welcome.consent.and')}{' '}
      <Link href="/privacy" style={[styles.link, { color: colors.primary }]}>
        {t('welcome.consent.privacy')}
      </Link>
      .
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    alignSelf: 'center',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: typography.fontWeight.bold,
  },
});
