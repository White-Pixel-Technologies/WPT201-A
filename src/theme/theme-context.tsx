import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import { useSession } from '../lib/session';
import { darkColors, lightColors, type ThemeColors } from './colors';
import { darkTagColors, lightTagColors, type TagColorName } from './tag-colors';

export type ThemeMode = 'system' | 'light' | 'dark';
export type TagColors = Record<TagColorName, string>;

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

type ThemeContextValue = {
  mode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  colors: ThemeColors;
  tagColors: TagColors;
  setMode: (mode: ThemeMode) => void;
  applySavedPreference: (preference: unknown) => void;
  isReady: boolean;
};

const STORAGE_KEY = '@wpt201a/theme-mode';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const { user, themePreference } = useSession();
  const userId = user?.id ?? null;

  const [localMode, setLocalMode] = useState<ThemeMode>('system');
  const [savedPreference, setSavedPreference] = useState<ThemeMode | null>(null);
  const [isReady, setIsReady] = useState(false);
  const hasUserSelectedMode = useRef(false);
  const previousUserId = useRef<string | null>(null);

  useEffect(() => {
    if (previousUserId.current && previousUserId.current !== userId) {
      setSavedPreference(null);
    }

    if (previousUserId.current && !userId) {
      hasUserSelectedMode.current = false;
      setLocalMode('system');
    }

    previousUserId.current = userId;
  }, [userId]);

  useEffect(() => {
    let isActive = true;

    async function loadThemeMode() {
      try {
        const savedMode = await AsyncStorage.getItem(STORAGE_KEY);

        if (isActive && !hasUserSelectedMode.current && isThemeMode(savedMode)) {
          setLocalMode(savedMode);
        }
      } catch (error) {
        console.warn('Could not load saved theme mode:', error);
      } finally {
        if (isActive) {
          setIsReady(true);
        }
      }
    }

    loadThemeMode();

    return () => {
      isActive = false;
    };
  }, []);

  const setMode = useCallback((newMode: ThemeMode) => {
    hasUserSelectedMode.current = true;
    setLocalMode(newMode);

    AsyncStorage.setItem(STORAGE_KEY, newMode).catch((error) => {
      console.warn('Could not save theme mode:', error);
    });
  }, []);

  const applySavedPreference = useCallback((preference: unknown) => {
    setSavedPreference(isThemeMode(preference) ? preference : null);
  }, []);

  const accountMode = isThemeMode(themePreference) ? themePreference : 'system';
  const mode = userId ? accountMode : (savedPreference ?? localMode);
  const resolvedMode = mode === 'system' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : mode;

  const colors = resolvedMode === 'dark' ? darkColors : lightColors;

  const tagColors: TagColors = resolvedMode === 'dark' ? darkTagColors : lightTagColors;

  const value = useMemo(
    () => ({
      mode,
      resolvedMode,
      colors,
      tagColors,
      setMode,
      applySavedPreference,
      isReady,
    }),
    [mode, resolvedMode, colors, tagColors, setMode, applySavedPreference, isReady],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}
