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

export const BASE_COLORS: Theme = { green:'#1F5C9E', dark:'#1F2937', gold:'#D9A521', ivory:'#F4F5F7', white:'#FFFFFF', muted:'#66707F', pale:'#E9EDF3', line:'#E2E6EC', red:'#B3402F' };

const DARK_OVERRIDES: Partial<Theme> = { ivory:'#10151C', white:'#18202E', dark:'#E8ECF2', muted:'#93A0B4', pale:'#1C2940', line:'#2A3A55' };

export const getTheme = (darkMode: boolean): Theme => darkMode ? { ...BASE_COLORS, ...DARK_OVERRIDES } : BASE_COLORS;
