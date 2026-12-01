import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';
import Text from './AppText';
import { t } from '../i18n';
import { spacing, typography } from '../theme';
import { useTheme } from '../theme/theme-context';

export default function PrivacyPolicyLink() {
  const { colors } = useTheme();

  return (
    <Text style={[styles.text, { color: colors.textSecondary }]}>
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
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    fontWeight: typography.fontWeight.medium,
    textAlign: 'center',
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: typography.fontWeight.bold,
  },
});
