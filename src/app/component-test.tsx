import { useState } from 'react';
import { Redirect } from 'expo-router';
import { Button, ScrollView, Switch, Text, View } from 'react-native';

import PlaceholderScreen from '../components/PlaceholderScreen';
import PrivacyPolicyLink from '../components/PrivacyPolicyLink';
import SourceForm from '../components/sources/SourceForm';
import ConfirmSheet from '../components/ui/ConfirmSheet';
import EmptyState from '../components/ui/EmptyState';
import InlineError from '../components/ui/InlineError';
import LoadingState from '../components/ui/LoadingState';
import OfflineBanner from '../components/ui/OfflineBanner';
import Toast from '../components/ui/Toast';
import { useNetworkStatus } from '../lib/useNetworkStatus';
import { useTheme } from '../theme/theme-context';

export default function ComponentTest() {
  // D3-PROD-GUARD: This page is for development only.
  // In production builds, redirect to 404 so the route is not exposed.
  if (!__DEV__) {
    return <Redirect href="/+not-found" />;
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { colors, resolvedMode, setMode } = useTheme();
  const isDark = resolvedMode === 'dark';

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { isOnline } = useNetworkStatus();

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [showOffline, setShowOffline] = useState(true);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [showConfirm, setShowConfirm] = useState(false);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [showToast, setShowToast] = useState(false);

  const sectionStyle = {
    marginTop: 24,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingBottom: 48,
      }}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: colors.text,
          marginBottom: 20,
        }}
      >
        WPT 201 - A UI Components
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text style={{ color: colors.text }}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
        <Switch value={isDark} onValueChange={(value) => setMode(value ? 'dark' : 'light')} />
      </View>

      <Text style={sectionStyle}>C01 - Offline Banner</Text>
      <OfflineBanner visible={showOffline && isOnline} />
      <Button title="Toggle Offline Banner" onPress={() => setShowOffline(!showOffline)} />

      <Text style={sectionStyle}>C02 - Empty State</Text>
      <EmptyState onAddSource={() => setShowToast(true)} />

      <Text style={sectionStyle}>C03 - Inline Error - All Variants</Text>
      <InlineError
        variant="error"
        message="Something went wrong. Please try again."
        onRetry={() => setShowToast(true)}
      />
      <InlineError variant="warning" message="This account starts below zero." />
      <InlineError variant="info" message="Connect to the internet to save." />
      <InlineError variant="success" message="Changes saved successfully." />

      <Text style={sectionStyle}>C04 - Loading State</Text>
      <LoadingState spinnerSize="small" onRetry={() => setShowToast(true)} />
      <LoadingState spinnerSize="large" onRetry={() => setShowToast(true)} />

      <Text style={sectionStyle}>C05 - Confirm Sheet</Text>
      <Button title="Open Confirm Sheet" onPress={() => setShowConfirm(true)} />
      <ConfirmSheet
        visible={showConfirm}
        onKeepEditing={() => setShowConfirm(false)}
        onDiscard={() => setShowConfirm(false)}
      />

      <Text style={sectionStyle}>C06 - Toast</Text>
      <Button title="Show Toast" onPress={() => setShowToast(true)} />
      <Toast
        visible={showToast}
        message="Changes saved"
        onUndo={() => setShowToast(false)}
        onDismiss={() => setShowToast(false)}
      />

      <Text style={sectionStyle}>C07 - Placeholder Screen</Text>
      <View
        style={{
          height: 190,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <PlaceholderScreen title="Your dashboard is ready">
          <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
            Your information will appear here.
          </Text>
        </PlaceholderScreen>
      </View>

      <Text style={sectionStyle}>C08 - Privacy Policy Link</Text>
      <View
        style={{
          padding: 20,
          borderRadius: 12,
          backgroundColor: colors.surface,
        }}
      >
        <PrivacyPolicyLink />
      </View>

      <Text style={sectionStyle}>C09 - Source Form</Text>
      <Text style={{ color: colors.textSecondary, marginBottom: 12 }}>
        Visual evidence only. Do not submit this form.
      </Text>
      <SourceForm existingSources={[]} onSuccess={() => {}} onCancel={() => {}} />
    </ScrollView>
  );
}
