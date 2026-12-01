export const brandColors = {
  primary: '#0F6E56',
  accent: '#854F0B',
} as const;

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceSecondary: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  primary: string;
  primarySurface: string;
  onPrimary: string;
  accent: string;
  success: string;
  successBackground: string;
  warning: string;
  warningBackground: string;
  error: string;
  errorBackground: string;
  inputBackground: string;
  overlay: string;
};

export const lightColors: ThemeColors = {
  background: '#F8F7F4',
  surface: '#FFFFFF',
  surfaceSecondary: '#F1EFE8',
  text: '#2C2C2A',
  textSecondary: '#5F5E5A',
  textMuted: '#5F5E5A',
  border: '#85847B',
  primary: '#0F6E56',
  primarySurface: '#E8F5F1',
  onPrimary: '#FFFFFF',
  accent: '#854F0B',
  success: '#3B6D11',
  successBackground: '#E7F5EC',
  warning: '#854F0B',
  warningBackground: '#FEF3C7',
  error: '#A32D2D',
  errorBackground: '#FDECEC',
  inputBackground: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.45)',
};

export const darkColors: ThemeColors = {
  background: '#1A1A18',
  surface: '#2C2C2A',
  surfaceSecondary: '#1A1A18',
  text: '#E8E6DF',
  textSecondary: '#A8A79F',
  textMuted: '#A8A79F',
  border: '#777772',
  primary: '#5DCAA5',
  primarySurface: '#14382F',
  onPrimary: '#1A1A18',
  accent: '#EF9F27',
  success: '#97C459',
  successBackground: '#1C3526',
  warning: '#EF9F27',
  warningBackground: '#443719',
  error: '#F09595',
  errorBackground: '#442222',
  inputBackground: '#2C2C2A',
  overlay: 'rgba(0,0,0,0.6)',
};
