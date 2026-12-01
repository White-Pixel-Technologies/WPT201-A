import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { StyleSheet, Text } from 'react-native';
import Toast from '../../components/ui/Toast';
import { t } from '../../i18n';
import { darkColors, lightColors } from '../colors';

let mockTheme: { colors: typeof lightColors; resolvedMode: 'light' | 'dark' } = {
  colors: lightColors,
  resolvedMode: 'light',
};

jest.mock('../theme-context', () => ({
  useTheme: () => mockTheme,
}));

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
