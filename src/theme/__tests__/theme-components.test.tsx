import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import ConfirmSheet from '../../components/ui/ConfirmSheet';
import EmptyState from '../../components/ui/EmptyState';
import InlineError from '../../components/ui/InlineError';
import LoadingState from '../../components/ui/LoadingState';
import OfflineBanner from '../../components/ui/OfflineBanner';
import PlaceholderScreen from '../../components/PlaceholderScreen';
import Toast from '../../components/ui/Toast';
import { t } from '../../i18n';
import { darkColors, lightColors } from '../colors';

let mockTheme: { colors: typeof lightColors; resolvedMode: 'light' | 'dark' } = {
  colors: lightColors,
  resolvedMode: 'light',
};
const mountedRenderers: ReactTestRenderer[] = [];

jest.mock('../theme-context', () => ({
  useTheme: () => mockTheme,
}));

jest.mock('@expo/vector-icons', () => ({ MaterialCommunityIcons: () => null }));

function render(element: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  mountedRenderers.push(renderer);
  return renderer;
}

afterEach(() => {
  act(() => {
    for (const renderer of mountedRenderers.splice(0)) renderer.unmount();
  });
});

function findTextStyle(renderer: ReactTestRenderer, text: string) {
  const node = renderer.root
    .findAllByType(Text)
    .find((instance) => instance.props.children === text);
  if (!node) throw new Error(`Could not find Text "${text}"`);
  return StyleSheet.flatten(node.props.style);
}

describe('Toast theme colors', () => {
  it.each([
    ['Light', lightColors, 'light', lightColors.onPrimary],
    ['Dark', darkColors, 'dark', darkColors.text],
  ] as const)(
    'uses the accessible inverse text color for Undo in %s mode',
    (_mode, colors, mode, textColor) => {
      mockTheme = { colors, resolvedMode: mode };
      let renderer!: ReactTestRenderer;

      act(() => {
        renderer = create(<Toast visible onUndo={() => undefined} />);
      });

      const undoText = renderer.root
        .findAllByType(Text)
        .find((node) => node.props.children === t('toast.undo'));

      expect(undoText).toBeDefined();
      expect(StyleSheet.flatten(undoText?.props.style).color).toBe(textColor);

      act(() => renderer.unmount());
    },
  );
});

describe('Shared component theme colors', () => {
  it.each([
    ['Light', lightColors, 'light'],
    ['Dark', darkColors, 'dark'],
  ] as const)('uses semantic palette colors in %s mode', (_mode, colors, mode) => {
    mockTheme = { colors, resolvedMode: mode };

    const emptyState = render(<EmptyState title="No items" description="Start by adding one." />);
    expect(StyleSheet.flatten(emptyState.root.findByType(View).props.style).backgroundColor).toBe(
      colors.surface,
    );
    expect(findTextStyle(emptyState, 'No items').color).toBe(colors.text);

    const inlineError = render(<InlineError message="Unable to load." />);
    const errorContainer = inlineError.root.findByProps({ accessibilityLiveRegion: 'polite' });
    expect(StyleSheet.flatten(errorContainer.props.style).backgroundColor).toBe(
      colors.errorBackground,
    );
    expect(findTextStyle(inlineError, 'Unable to load.').color).toBe(colors.error);

    const offline = render(<OfflineBanner visible />);
    const offlineContainer = offline.root.findByProps({ accessibilityLiveRegion: 'polite' });
    expect(StyleSheet.flatten(offlineContainer.props.style).backgroundColor).toBe(
      colors.warningBackground,
    );
    expect(findTextStyle(offline, t('info.offline')).color).toBe(colors.warning);

    const loading = render(<LoadingState />);
    expect(loading.root.findByType(ActivityIndicator).props.color).toBe(colors.primary);
    const skeletons = loading.root.findAllByType(View).filter((node) => {
      return StyleSheet.flatten(node.props.style).backgroundColor === colors.surfaceSecondary;
    });
    expect(skeletons).toHaveLength(2);

    const placeholder = render(<PlaceholderScreen title="Coming soon" />);
    expect(
      StyleSheet.flatten(placeholder.root.findByType(ScrollView).props.style).backgroundColor,
    ).toBe(colors.background);
    expect(findTextStyle(placeholder, 'Coming soon').color).toBe(colors.text);

    const confirmSheet = render(
      <ConfirmSheet
        visible
        title="Discard changes?"
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onKeepEditing={() => undefined}
        onDiscard={() => undefined}
      />,
    );
    expect(confirmSheet.root.findByType(Modal).props.visible).toBe(true);
    const views = confirmSheet.root.findAllByType(View);
    expect(StyleSheet.flatten(views[0].props.style).backgroundColor).toBe(colors.overlay);
    expect(StyleSheet.flatten(views[1].props.style).backgroundColor).toBe(colors.surface);
    expect(findTextStyle(confirmSheet, 'Discard changes?').color).toBe(colors.text);
    expect(findTextStyle(confirmSheet, 'Keep editing').color).toBe(colors.primary);
    expect(findTextStyle(confirmSheet, 'Discard').color).toBe(colors.onPrimary);

    const confirmButton = confirmSheet.root.findAllByProps({ accessibilityLabel: 'Discard' })[0];
    expect(confirmButton).toBeDefined();
    expect(StyleSheet.flatten(confirmButton.props.style)?.backgroundColor).toBe(colors.error);
  });
});
