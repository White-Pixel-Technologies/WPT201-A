import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Colors } from '../constants/colors';
import { t } from '../i18n';

export default function PrivacyPolicyLink() {
  return (
    <Text style={styles.text}>
      {t('welcome.consent.prefix')}{' '}
      <Link href="/terms" style={styles.link}>
        {t('welcome.consent.terms')}
      </Link>{' '}
      {t('welcome.consent.and')}{' '}
      <Link href="/privacy" style={styles.link}>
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
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  link: {
    color: Colors.primary,
    textDecorationLine: 'underline',
    fontWeight: '700',
  },
});
