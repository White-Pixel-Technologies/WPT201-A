import { Link } from 'expo-router';
import PlaceholderScreen from '../../components/PlaceholderScreen';
import PrivacyPolicyLink from '../../components/PrivacyPolicyLink';
import { t } from '../../i18n';

export default function Welcome() {
  return (
    <>
      <PlaceholderScreen title={t('app.name')} />
      <PrivacyPolicyLink />
      <Link href="/terms">{t('welcome.consent.terms')}</Link>
    </>
  );
}
