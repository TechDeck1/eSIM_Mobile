import { useColorScheme } from 'react-native';

export const lightTheme = {
  ground: '#FFFFFF',
  surface: '#F2FAF5',
  primary: '#157a49',
  primaryDark: '#0d5c37',
  text: '#16201c',
  textSecondary: '#667085',
  border: '#EAECE9',
  error: '#DC2626',
  success: '#22B56A',
  warning: '#F59E0B',
};

const darkTheme: typeof lightTheme = {
  ground: '#0D0D0D',
  surface: '#1A1A1A',
  primary: '#157a49',
  primaryDark: '#0d5c37',
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  border: '#2A2A2A',
  error: '#EF5350',
  success: '#66BB6A',
  warning: '#FFA726',
};

export type Theme = typeof lightTheme;

export function useTheme(): Theme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkTheme : lightTheme;
}
