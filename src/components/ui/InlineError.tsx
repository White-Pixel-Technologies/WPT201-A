import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { t } from '../../i18n';
import { useTheme } from '../../theme/theme-context';

type InlineErrorProps = {
  message?: string;
  onRetry?: () => void;
  /** Kept for backwards compatibility — if omitted, resolved from ThemeContext */
  isDark?: boolean;
  variant?: 'error' | 'warning' | 'info' | 'success';
};

const variantIcons = {
  error: 'alert-circle-outline' as const,
  warning: 'alert-outline' as const,
  info: 'information-outline' as const,
  success: 'check-circle-outline' as const,
};

export default function InlineError({
  message,
  onRetry,
  isDark: isDarkProp,
  variant = 'error',
}: InlineErrorProps) {
  // D3: Use ThemeContext as the authoritative theme signal.
  // Caller can override via isDark prop for backwards compatibility.
  const { colors: themeColors, resolvedMode } = useTheme();
  const palette = themeColors;

  const paletteByVariant = {
    error: { color: palette.error, background: palette.errorBackground },
    warning: { color: palette.warning, background: palette.warningBackground },
    info: { color: palette.primary, background: palette.primarySurface },
    success: { color: palette.success, background: palette.successBackground },
  };

  const { color, background } = paletteByVariant[variant];
  const icon = variantIcons[variant];

  return (
    <View
      style={[styles.container, { backgroundColor: background }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.content}>
        <MaterialCommunityIcons name={icon} size={20} color={color} accessible={false} />
        <Text style={[styles.message, { color }]}>{message ?? t('err.generic')}</Text>
      </View>

      {onRetry && (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel={t('action.retry')}
          style={styles.button}
        >
          <Text style={[styles.buttonText, { color }]}>{t('action.retry')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  message: {
    fontSize: 14,
    flex: 1,
  },
  button: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonText: {
    fontWeight: '600',
  },
});
