import React from 'react';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ScrollView, StyleSheet, Switch, Text } from 'react-native';
import ComponentTest from '../app/component-test';
import TabsLayout from '../app/(tabs)/_layout';
import Settings from '../app/(tabs)/settings';
import DeleteAccountInfo from '../app/(public)/delete-account';
import { NavigationText } from '../constants/navigation';
import { darkColors, lightColors } from '../theme/colors';

const mockRouterPush = jest.fn();
const mockSetMode = jest.fn();
const mockLogout = jest.fn();
let mockThemeColors = lightColors;
let mockResolvedMode: 'light' | 'dark' = 'light';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

jest.mock('expo-router', () => {
  const ReactModule = jest.requireActual('react');
  const Stack = Object.assign(() => null, { Screen: () => null });
  const Tabs = Object.assign(
    ({
      tabBar,
      children,
    }: {
      tabBar?: (props: {
        state: { index: number; routes: { key: string; name: string }[] };
        navigation: { navigate: (name: string) => void };
      }) => React.ReactNode;
      children?: React.ReactNode;
    }) =>
      ReactModule.createElement(
        ReactModule.Fragment,
        null,
        tabBar?.({
          state: {
            index: 0,
            routes: ['home', 'transactions', 'sources', 'settings'].map((name) => ({
              key: name,
              name,
            })),
          },
          navigation: { navigate: () => undefined },
        }),
        children,
      ),
    { Screen: () => null },
  );

  return {
    Link: ({ children }: { children?: React.ReactNode }) =>
      ReactModule.createElement(ReactModule.Fragment, null, children),
    Redirect: () => null,
    Stack,
    Tabs,
    useRouter: () => ({
      push: (...args: unknown[]) => mockRouterPush(...args),
    }),
    usePathname: () => '/home',
  };
});

jest.mock('../theme/theme-context', () => ({
  useTheme: () => ({
    colors: mockThemeColors,
    resolvedMode: mockResolvedMode,
    setMode: (...args: unknown[]) => mockSetMode(...args),
  }),
}));

jest.mock('../lib/useNetworkStatus', () => ({
  useNetworkStatus: () => ({ isOnline: true }),
}));

jest.mock('../lib/session', () => ({
  useSession: () => ({ logout: (...args: unknown[]) => mockLogout(...args) }),
}));

jest.mock('../components/ui/ConfirmSheet', () => ({ __esModule: true, default: () => null }));
jest.mock('../components/ui/EmptyState', () => ({ __esModule: true, default: () => null }));
jest.mock('../components/ui/InlineError', () => ({ __esModule: true, default: () => null }));
jest.mock('../components/ui/LoadingState', () => ({ __esModule: true, default: () => null }));
jest.mock('../components/ui/OfflineBanner', () => ({ __esModule: true, default: () => null }));
jest.mock('../components/ui/Toast', () => ({ __esModule: true, default: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ bottom: 0 }),
}));
jest.mock('@expo/vector-icons', () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

function render(element: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  return renderer;
}

function textContent(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(textContent).join('');
  if (value && typeof value === 'object' && 'children' in value) {
    return textContent((value as { children?: unknown }).children);
  }
  return '';
}

function findText(renderer: ReactTestRenderer, snippet: string) {
  const node = renderer.root
    .findAllByType(Text)
    .find((instance) => textContent(instance.props.children).includes(snippet));

  if (!node) throw new Error(`Could not find Text containing "${snippet}"`);
  return node;
}

function luminance(color: string): number {
  const channels = color.match(/[0-9a-f]{2}/gi);
  if (!channels || channels.length !== 3) throw new Error(`Invalid hex color: ${color}`);

  const linear = channels.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe('Theme palette accessibility', () => {
  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ])('keeps semantic text and status pairs readable in %s mode', (_mode, colors) => {
    const textPairs = [
      [colors.text, colors.background],
      [colors.textSecondary, colors.background],
      [colors.primary, colors.background],
      [colors.onPrimary, colors.primary],
      [colors.error, colors.errorBackground],
      [colors.warning, colors.warningBackground],
      [colors.success, colors.successBackground],
    ];

    for (const [foreground, background] of textPairs) {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }

    for (const surface of [
      colors.background,
      colors.surface,
      colors.surfaceSecondary,
      colors.inputBackground,
    ]) {
      expect(contrastRatio(colors.border, surface)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('Delete Account theme', () => {
  beforeEach(() => {
    mockRouterPush.mockReset();
    mockSetMode.mockReset();
  });

  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ])('uses %s semantic colors and preserves login navigation', (_mode, colors) => {
    mockThemeColors = colors;

    const renderer = render(<DeleteAccountInfo />);
    const scrollView = renderer.root.findByType(ScrollView);

    expect(StyleSheet.flatten(scrollView.props.style).backgroundColor).toBe(colors.background);
    expect(StyleSheet.flatten(scrollView.props.contentContainerStyle).backgroundColor).toBe(
      colors.background,
    );
    expect(StyleSheet.flatten(findText(renderer, 'How to Delete Your').props.style).color).toBe(
      colors.text,
    );
    expect(StyleSheet.flatten(findText(renderer, 'Last updated:').props.style).color).toBe(
      colors.textMuted,
    );
    expect(
      StyleSheet.flatten(findText(renderer, 'This action is permanent').props.style).color,
    ).toBe(colors.error);

    const loginButton = renderer.root.findByProps({
      accessibilityLabel: 'Log in to delete account',
    });
    expect(StyleSheet.flatten(loginButton.props.style).backgroundColor).toBe(colors.primary);
    expect(
      StyleSheet.flatten(findText(renderer, 'Log In to Delete Account').props.style).color,
    ).toBe(colors.onPrimary);

    act(() => {
      loginButton.props.onPress();
    });

    expect(mockRouterPush).toHaveBeenCalledWith('/(auth)/login');
  });
});

describe('Component Test page theme', () => {
  it.each([
    ['Light', lightColors, 'light'],
    ['Dark', darkColors, 'dark'],
  ] as const)('uses %s semantic colors and updates the selected mode', (_mode, colors, mode) => {
    mockThemeColors = colors;
    mockResolvedMode = mode;

    const renderer = render(<ComponentTest />);
    const scrollView = renderer.root.findByType(ScrollView);

    expect(StyleSheet.flatten(scrollView.props.style).backgroundColor).toBe(colors.background);
    expect(
      StyleSheet.flatten(findText(renderer, 'WPT 201 - A UI Components').props.style).color,
    ).toBe(colors.text);

    const switchControl = renderer.root
      .findAllByType(Switch)
      .find((control) => control.props.value === (mode === 'dark'));

    if (!switchControl) {
      throw new Error(`Expected the ${mode} theme switch to be rendered`);
    }

    expect(switchControl.props.value).toBe(mode === 'dark');

    act(() => {
      switchControl.props.onValueChange(mode !== 'dark');
    });

    expect(mockSetMode).toHaveBeenCalledWith(mode === 'dark' ? 'light' : 'dark');
  });
});

describe('Tab bar theme', () => {
  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ])('uses the active %s semantic colors', (_mode, colors) => {
    mockThemeColors = colors;

    const renderer = render(<TabsLayout />);
    const addButton = renderer.root.findByProps({
      accessibilityLabel: NavigationText.addTransaction,
    });
    const addButtonStyle = StyleSheet.flatten(addButton.props.style);

    expect(addButtonStyle.backgroundColor).toBe(colors.primary);
    expect(addButtonStyle.shadowColor).toBe(colors.overlay);
  });
});

describe('Settings D-21', () => {
  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ])('keeps only the Log out row in %s mode', (_mode, colors) => {
    mockThemeColors = colors;

    const renderer = render(<Settings />);
    const rows = renderer.root
      .findAllByProps({ accessibilityLabel: 'Log out' })
      .filter((row) => typeof row.props.onPress === 'function');
    const logoutLabels = renderer.root
      .findAllByType(Text)
      .filter((node) => textContent(node.props.children) === 'Log out');
    const actionHandlers = renderer.root
      .findAll((node) => typeof node.props.onPress === 'function')
      .map((node) => node.props.onPress);

    expect(new Set(actionHandlers).size).toBe(1);
    expect(new Set(rows.map((row) => row.props.onPress)).size).toBe(1);
    expect(logoutLabels).toHaveLength(1);
    expect(rows[0].props.accessibilityLabel).toBe('Log out');
    expect(StyleSheet.flatten(rows[0].props.style)).toMatchObject({
      backgroundColor: colors.surface,
      borderColor: colors.border,
    });
    expect(
      StyleSheet.flatten(renderer.root.findByType(ScrollView).props.style).backgroundColor,
    ).toBe(colors.background);
  });
});
