import React, { useEffect, useState } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import * as ReactNative from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors } from '../colors';
import { ThemeProvider, useTheme } from '../theme-context';

let mockColorScheme: ReturnType<typeof ReactNative.useColorScheme> = 'light';
let mockSessionUser: { id: string } | null = null;
let mockThemePreference: unknown = null;
const mockSchemeListeners = new Set<
  (scheme: ReturnType<typeof ReactNative.useColorScheme>) => void
>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

jest.mock('../../lib/session', () => ({
  useSession: () => ({ user: mockSessionUser, themePreference: mockThemePreference }),
}));

const getItem = AsyncStorage.getItem as jest.Mock;
const setItem = AsyncStorage.setItem as jest.Mock;
const useColorScheme = jest.spyOn(ReactNative, 'useColorScheme');

function ThemeProbe({ capture }: { capture: (value: ReturnType<typeof useTheme>) => void }) {
  capture(useTheme());
  return null;
}

function emitColorScheme(scheme: ReturnType<typeof ReactNative.useColorScheme>) {
  mockColorScheme = scheme;
  for (const listener of mockSchemeListeners) listener(scheme);
}

describe('ThemeProvider persistence and system mode', () => {
  beforeEach(() => {
    getItem.mockReset();
    setItem.mockReset();
    setItem.mockResolvedValue(undefined);
    mockSchemeListeners.clear();
    mockColorScheme = 'light';
    mockSessionUser = null;
    mockThemePreference = null;
    useColorScheme.mockImplementation(() => {
      const [scheme, setScheme] = useState(mockColorScheme);

      useEffect(() => {
        mockSchemeListeners.add(setScheme);
        return () => {
          mockSchemeListeners.delete(setScheme);
        };
      }, []);

      return scheme;
    });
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

  it.each(['invalid', '', null] as const)(
    'falls back to System when persisted mode is %s',
    async (savedMode) => {
      getItem.mockResolvedValue(savedMode);
      mockColorScheme = 'dark';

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

      expect(theme.mode).toBe('system');
      expect(theme.resolvedMode).toBe('dark');
      expect(theme.colors).toBe(darkColors);
      expect(theme.isReady).toBe(true);

      act(() => renderer.unmount());
    },
  );

  it('falls back to System when persisted mode cannot be read', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    getItem.mockRejectedValue(new Error('storage unavailable'));
    mockColorScheme = 'dark';

    let theme!: ReturnType<typeof useTheme>;
    let renderer!: ReactTestRenderer;

    try {
      await act(async () => {
        renderer = create(
          <ThemeProvider>
            <ThemeProbe capture={(value) => (theme = value)} />
          </ThemeProvider>,
        );
        await Promise.resolve();
      });

      expect(theme.mode).toBe('system');
      expect(theme.resolvedMode).toBe('dark');
      expect(theme.isReady).toBe(true);
      expect(warn).toHaveBeenCalledWith('Could not load saved theme mode:', expect.any(Error));
    } finally {
      warn.mockRestore();
      act(() => renderer.unmount());
    }
  });

  it.each(['light', 'dark'] as const)(
    'defaults to System and follows the %s device appearance when no mode is saved',
    async (systemMode) => {
      getItem.mockResolvedValue(null);
      mockColorScheme = systemMode;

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

      expect(theme.mode).toBe('system');
      expect(theme.resolvedMode).toBe(systemMode);
      expect(theme.colors).toBe(systemMode === 'dark' ? darkColors : lightColors);

      const nextSystemMode = systemMode === 'dark' ? 'light' : 'dark';
      act(() => emitColorScheme(nextSystemMode));

      expect(theme.mode).toBe('system');
      expect(theme.resolvedMode).toBe(nextSystemMode);
      expect(theme.colors).toBe(nextSystemMode === 'dark' ? darkColors : lightColors);

      act(() => renderer.unmount());
    },
  );

  it.each([
    ['light', 'dark', 'light'],
    ['dark', 'light', 'dark'],
    ['system', 'light', 'light'],
  ] as const)(
    'applies saved user preference %s without writing it locally',
    async (preference, systemMode, expectedMode) => {
      getItem.mockResolvedValue('dark');
      mockColorScheme = systemMode;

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

      act(() => theme.applySavedPreference(preference));

      expect(theme.mode).toBe(preference);
      expect(theme.resolvedMode).toBe(expectedMode);
      expect(theme.colors).toBe(expectedMode === 'dark' ? darkColors : lightColors);
      expect(setItem).not.toHaveBeenCalled();

      act(() => theme.applySavedPreference('invalid'));
      expect(theme.mode).toBe('dark');
      expect(theme.resolvedMode).toBe('dark');

      act(() => renderer.unmount());
    },
  );

  it('uses the System preference when a saved user preference is invalid', async () => {
    getItem.mockResolvedValue(null);
    mockColorScheme = 'dark';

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

    act(() => theme.applySavedPreference('sepia'));

    expect(theme.mode).toBe('system');
    expect(theme.resolvedMode).toBe('dark');
    expect(setItem).not.toHaveBeenCalled();

    act(() => renderer.unmount());
  });

  it.each([
    ['light', 'dark', lightColors],
    ['dark', 'light', darkColors],
  ] as const)(
    'lets an explicit %s preference override a %s device appearance',
    async (selectedMode, systemMode, expectedColors) => {
      getItem.mockResolvedValue('system');
      mockColorScheme = systemMode;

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

      act(() => theme.setMode(selectedMode));

      expect(theme.mode).toBe(selectedMode);
      expect(theme.resolvedMode).toBe(selectedMode);
      expect(theme.colors).toBe(expectedColors);
      expect(setItem).toHaveBeenCalledWith('@wpt201a/theme-mode', selectedMode);

      act(() => renderer.unmount());
    },
  );

  it('updates immediately when a user selects a mode and follows system changes only in system mode', async () => {
    getItem.mockResolvedValue('system');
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

    expect(theme.resolvedMode).toBe('light');

    act(() => emitColorScheme('dark'));
    expect(theme.resolvedMode).toBe('dark');
    expect(theme.colors).toBe(darkColors);

    act(() => theme.setMode('light'));
    expect(theme.mode).toBe('light');
    expect(theme.resolvedMode).toBe('light');
    expect(theme.colors).toBe(lightColors);

    act(() => emitColorScheme('dark'));
    expect(theme.resolvedMode).toBe('light');

    act(() => theme.setMode('system'));
    expect(theme.mode).toBe('system');
    expect(theme.resolvedMode).toBe('dark');

    act(() => emitColorScheme('light'));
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

  it.each([
    ['light', 'dark', 'light'],
    ['dark', 'light', 'dark'],
    ['system', 'dark', 'dark'],
  ] as const)(
    'uses the authenticated user_settings theme %s over the %s system appearance',
    async (preference, systemMode, expectedMode) => {
      mockSessionUser = { id: 'user-a' };
      mockThemePreference = preference;
      mockColorScheme = systemMode;
      getItem.mockResolvedValue('dark');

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

      expect(theme.mode).toBe(preference);
      expect(theme.resolvedMode).toBe(expectedMode);

      if (preference === 'system') {
        act(() => emitColorScheme('light'));
        expect(theme.resolvedMode).toBe('light');
      } else {
        act(() => emitColorScheme(preference === 'light' ? 'dark' : 'light'));
        expect(theme.resolvedMode).toBe(preference);
      }

      act(() => renderer.unmount());
    },
  );

  it.each([null, 'invalid'])(
    'falls back to System for an unavailable theme value: %s',
    async (value) => {
      mockSessionUser = { id: 'user-a' };
      mockThemePreference = value;
      mockColorScheme = 'dark';
      getItem.mockResolvedValue('light');

      let theme!: ReturnType<typeof useTheme>;
      let renderer!: ReactTestRenderer;

      await act(async () => {
        renderer = create(
          <ThemeProvider>
            <ThemeProbe capture={(current) => (theme = current)} />
          </ThemeProvider>,
        );
        await Promise.resolve();
      });

      expect(theme.mode).toBe('system');
      expect(theme.resolvedMode).toBe('dark');
      act(() => renderer.unmount());
    },
  );

  it('clears the previous account preference on account switch and logout', async () => {
    mockSessionUser = { id: 'user-a' };
    mockThemePreference = 'light';
    getItem.mockResolvedValue('dark');

    let theme!: ReturnType<typeof useTheme>;
    let renderer!: ReactTestRenderer;

    await act(async () => {
      renderer = create(
        <ThemeProvider>
          <ThemeProbe capture={(current) => (theme = current)} />
        </ThemeProvider>,
      );
      await Promise.resolve();
    });
    expect(theme.mode).toBe('light');

    mockSessionUser = { id: 'user-b' };
    mockThemePreference = null;
    act(() => {
      renderer.update(
        <ThemeProvider>
          <ThemeProbe capture={(current) => (theme = current)} />
        </ThemeProvider>,
      );
    });
    expect(theme.mode).toBe('system');

    mockSessionUser = null;
    act(() => {
      renderer.update(
        <ThemeProvider>
          <ThemeProbe capture={(current) => (theme = current)} />
        </ThemeProvider>,
      );
    });
    expect(theme.mode).toBe('system');
    act(() => renderer.unmount());
  });
});
