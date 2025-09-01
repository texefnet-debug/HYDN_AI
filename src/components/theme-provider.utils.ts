// Helper types and context for ThemeProvider moved out to keep the
// component file export-only (improves Fast Refresh behavior).
import * as React from "react"

export type Theme = "dark" | "light" | "system"

export type ThemeContextType = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const ThemeContext = React.createContext<ThemeContextType | null>(null)

export function ensureThemeContext(ctx: ThemeContextType | null): ThemeContextType {
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider")
  return ctx
}

import { useContext } from "react"

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext)
  return ensureThemeContext(context)
}
