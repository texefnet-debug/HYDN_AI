// HYDN_TAGS: ["component","theme","provider","hydn"]
"use client"

import * as React from "react"
import { useContext, useEffect, useState } from "react"
import { ThemeProviderProps } from "next-themes/dist/types"
import type { Theme, ThemeContextType } from "./theme-provider.utils"
import { ThemeContext, ensureThemeContext } from "./theme-provider.utils"

export function ThemeProvider({
  children,
  defaultTheme = "system",
  value: _value,
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme")
      return (savedTheme && (savedTheme === "dark" || savedTheme === "light" || savedTheme === "system")
        ? savedTheme
        : defaultTheme) as Theme
    }
    return defaultTheme as Theme
  })

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"
      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const value: ThemeContextType = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem("theme", theme)
      setTheme(theme)
    },
  }

  return (
    <ThemeContext.Provider value={value} {...props}>
      {children}
    </ThemeContext.Provider>
  )
}

// kept intentionally component-only to improve Fast Refresh; useTheme is
// provided from `src/hooks/useTheme.ts` which imports the context from
// the utils module.
