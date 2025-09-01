import { useContext } from 'react'
import { ThemeContext } from '@/components/theme-provider.utils'

export type Theme = 'dark' | 'light' | 'system'

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within a ThemeProvider')
  return context
}
