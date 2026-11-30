import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { t } from '../i18n';
import { useTheme } from '../theme/theme-context';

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
    marginTop: 18,
    marginBottom: 18,
    alignSelf: 'center',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: '700',
  },
});
