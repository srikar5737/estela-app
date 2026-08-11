import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { elevation, palette, type Elevation, type Palette } from './palette';

/**
 * The app has one appearance: the approved bright palette. The founder's
 * references are light throughout, and pastel category surfaces do not survive
 * being darkened, so there is no dark variant to switch between.
 *
 * The provider is kept — rather than importing `palette` directly everywhere —
 * so that a second appearance, or a per-clinic theme, stays a one-file change.
 */
export interface Theme {
  palette: Palette;
  elevation: { low: Elevation; high: Elevation };
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useMemo<Theme>(() => ({ palette, elevation }), []);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside <ThemeProvider>.');
  return theme;
}
