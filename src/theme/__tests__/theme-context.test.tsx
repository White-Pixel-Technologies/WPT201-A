import React, { useState } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import * as ReactNative from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors } from '../colors';
import { ThemeProvider, useTheme } from '../theme-context';

let mockColorScheme: ReturnType<typeof ReactNative.useColorScheme> = 'light';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

const getItem = AsyncStorage.getItem as jest.Mock;
const setItem = AsyncStorage.setItem as jest.Mock;
const useColorScheme = jest.spyOn(ReactNative, 'useColorScheme');

function ThemeProbe({ capture }: { capture: (value: ReturnType<typeof useTheme>) => void }) {
  capture(useTheme());
  return null;
}

function ThemeHarness({
  capture,
  exposeRefresh,
}: {
  capture: (value: ReturnType<typeof useTheme>) => void;
  exposeRefresh: (refresh: () => void) => void;
}) {
  const [, setRefreshVersion] = useState(0);
  exposeRefresh(() => setRefreshVersion((version) => version + 1));

  return (
    <ThemeProvider>
      <ThemeProbe capture={capture} />
    </ThemeProvider>
  );
}

describe('ThemeProvider persistence and system mode', () => {
  beforeEach(() => {
    getItem.mockReset();
    setItem.mockReset();
    setItem.mockResolvedValue(undefined);
    mockColorScheme = 'light';
    useColorScheme.mockImplementation(() => mockColorScheme);
  });

  it.each(['system', 'light', 'dark'] as const)(
    'restores the saved %s mode and matching palette',
    async (savedMode) => {
      getItem.mockResolvedValue(savedMode);
      let theme!: ReturnType<typeof useTheme>;
      let renderer!: ReactTestRenderer;

      await act(async () => {
        renderer = create(
          <ThemeProvider>
            <ThemeProbe capture={(value) => (theme = value)} />
          </ThemeProvider>,
        );
        await Promise.resolve();
      });

      expect(getItem).toHaveBeenCalledWith('@wpt201a/theme-mode');
      expect(theme.mode).toBe(savedMode);
      expect(theme.resolvedMode).toBe(savedMode === 'dark' ? 'dark' : 'light');
      expect(theme.colors).toBe(savedMode === 'dark' ? darkColors : lightColors);
      expect(theme.isReady).toBe(true);

      act(() => renderer.unmount());
    },
  );

  it('updates immediately when a user selects a mode and follows system changes only in system mode', async () => {
    getItem.mockResolvedValue('system');
    let theme!: ReturnType<typeof useTheme>;
    let refresh!: () => void;
    let renderer!: ReactTestRenderer;

    await act(async () => {
      renderer = create(
        <ThemeHarness
          capture={(value) => (theme = value)}
          exposeRefresh={(callback) => (refresh = callback)}
        />,
      );
      await Promise.resolve();
    });

    expect(theme.resolvedMode).toBe('light');

    act(() => {
      mockColorScheme = 'dark';
      refresh();
    });
    expect(theme.resolvedMode).toBe('dark');
    expect(theme.colors).toBe(darkColors);

    act(() => theme.setMode('light'));
    expect(theme.mode).toBe('light');
    expect(theme.resolvedMode).toBe('light');
    expect(theme.colors).toBe(lightColors);

    act(() => {
      mockColorScheme = 'dark';
      refresh();
    });
    expect(theme.resolvedMode).toBe('light');

    act(() => renderer.unmount());
  });

  it('persists and restores a selected mode after remount', async () => {
    let storedMode = 'system';
    getItem.mockImplementation(async () => storedMode);
    setItem.mockImplementation(async (_key: string, value: string) => {
      storedMode = value;
    });
    let theme!: ReturnType<typeof useTheme>;
    let renderer!: ReactTestRenderer;
    const renderProvider = () => (
      <ThemeProvider>
        <ThemeProbe capture={(value) => (theme = value)} />
      </ThemeProvider>
    );

    await act(async () => {
      renderer = create(renderProvider());
      await Promise.resolve();
    });

    act(() => theme.setMode('dark'));
    expect(theme.resolvedMode).toBe('dark');
    await act(async () => {
      await setItem.mock.results[0].value;
      renderer.unmount();
      renderer = create(renderProvider());
      await Promise.resolve();
    });

    expect(theme.mode).toBe('dark');
    expect(theme.resolvedMode).toBe('dark');
    expect(theme.colors).toBe(darkColors);

    act(() => renderer.unmount());
  });

  it('does not let a late persisted read overwrite a newer selection', async () => {
    let resolveStoredMode!: (mode: string | null) => void;
    getItem.mockImplementation(
      () =>
        new Promise<string | null>((resolve) => {
          resolveStoredMode = resolve;
        }),
    );
    setItem.mockResolvedValue(undefined);
    let theme!: ReturnType<typeof useTheme>;
    let renderer!: ReactTestRenderer;

    act(() => {
      renderer = create(
        <ThemeProvider>
          <ThemeProbe capture={(value) => (theme = value)} />
        </ThemeProvider>,
      );
    });

    act(() => theme.setMode('dark'));
    expect(theme.resolvedMode).toBe('dark');

    await act(async () => {
      resolveStoredMode('light');
      await Promise.resolve();
    });

    expect(theme.mode).toBe('dark');
    expect(theme.resolvedMode).toBe('dark');
    expect(theme.isReady).toBe(true);

    act(() => renderer.unmount());
  });
});
