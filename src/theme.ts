export interface Theme {
  green: string;
  dark: string;
  gold: string;
  ivory: string;
  white: string;
  muted: string;
  pale: string;
  line: string;
  red: string;
}

export const BASE_COLORS: Theme = { green:'#075B3B', dark:'#183B2C', gold:'#D5A62E', ivory:'#F7F5EF', white:'#FFFFFF', muted:'#718078', pale:'#E8F0E9', line:'#E2E9E3', red:'#A34A3A' };

const DARK_OVERRIDES: Partial<Theme> = { ivory:'#101B16', white:'#192820', dark:'#F3F7F3', muted:'#AAB9AF', pale:'#243A2D', line:'#34483B' };

export const getTheme = (darkMode: boolean): Theme => darkMode ? { ...BASE_COLORS, ...DARK_OVERRIDES } : BASE_COLORS;
