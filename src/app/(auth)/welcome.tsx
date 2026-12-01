import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import PrivacyPolicyLink from '../../components/PrivacyPolicyLink';
import { t } from '../../i18n';
import { useTheme } from '../../theme/theme-context';

export default function Welcome() {
  const { colors } = useTheme();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.logo, { color: colors.primary }]}>{t('app.name')}</Text>

      <View style={styles.actions}>
        <Link href="/(auth)/signup" asChild>
          <Pressable
            style={StyleSheet.flatten([styles.primaryButton, { backgroundColor: colors.primary }])}
            accessibilityRole="button"
            accessibilityLabel={t('welcome.create_account')}
          >
            <Text style={[styles.primaryText, { color: colors.onPrimary }]}>
              {t('welcome.create_account')}
            </Text>
          </Pressable>
        </Link>

        <Link href="/(auth)/login" asChild>
          <Pressable
            style={StyleSheet.flatten([
              styles.secondaryButton,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ])}
            accessibilityRole="button"
            accessibilityLabel={t('welcome.login')}
          >
            <Text style={[styles.secondaryText, { color: colors.text }]}>{t('welcome.login')}</Text>
          </Pressable>
        </Link>
      </View>

      <PrivacyPolicyLink />
      <Text style={[styles.credit, { color: colors.textMuted }]}>{t('welcome.credit')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 28,
    gap: 18,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    borderWidth: 1.5,
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '700',
  },
  credit: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 'auto',
    paddingBottom: 12,
  },
});
