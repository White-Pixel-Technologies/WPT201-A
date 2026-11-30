import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { t } from '../../i18n';
import { useTheme } from '../../theme/theme-context';

type OfflineBannerProps = {
  visible: boolean;
};

export default function OfflineBanner({ visible }: OfflineBannerProps) {
  // D3: Use semantic warning tokens from ThemeContext.
  const { colors } = useTheme();

  if (!visible) return null;

  const bannerBg = colors.warningBackground;
  const textColor = colors.warning;

  return (
    <View
      style={[styles.container, { backgroundColor: bannerBg }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <MaterialCommunityIcons name="wifi-off" size={18} color={textColor} accessible={false} />

      <Text style={[styles.message, { color: textColor }]}>{t('info.offline')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    borderRadius: 8,
  },
  message: {
    flex: 1,
    fontSize: 14,
  },
});
