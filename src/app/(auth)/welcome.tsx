import { Redirect } from 'expo-router';

export default function Welcome() {
  return <Redirect href="/(auth)/login" />;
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
