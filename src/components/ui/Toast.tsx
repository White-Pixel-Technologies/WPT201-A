import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { t } from '../../i18n';
import { useTheme } from '../../theme/theme-context';

type ToastProps = {
  visible: boolean;
  message?: string;
  onUndo?: () => void;
  onDismiss?: () => void;
};

export default function Toast({ visible, message, onUndo, onDismiss }: ToastProps) {
  // Toast uses inverse text/surface tokens in Light and an elevated surface in Dark.
  const { colors, resolvedMode } = useTheme();
  const isDark = resolvedMode === 'dark';

  // Toast background: inverted in light mode, elevated surface in dark mode.
  const toastBg = isDark ? colors.surface : colors.text;
  const toastText = isDark ? colors.text : colors.onPrimary;

  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      return;
    }

    Animated.timing(opacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    const duration = onUndo ? 5000 : 3000;

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          onDismiss?.();
        }
      });
    }, duration);

    return () => clearTimeout(timer);
  }, [visible, opacity, onDismiss, onUndo]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          backgroundColor: toastBg,
          borderColor: colors.border,
          borderWidth: isDark ? 1 : 0,
        },
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={[styles.message, { color: toastText }]}>{message ?? t('toast.saved')}</Text>

      {onUndo && (
        <Pressable
          onPress={onUndo}
          accessibilityRole="button"
          accessibilityLabel={t('toast.undo')}
          style={styles.undoButton}
        >
          <Text style={[styles.undoText, { color: toastText }]}>{t('toast.undo')}</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    elevation: 5,
  },
  message: {
    fontSize: 14,
    flex: 1,
  },
  undoButton: {
    padding: 6,
    minHeight: 44,
    justifyContent: 'center',
  },
  undoText: {
    fontWeight: '700',
  },
});
