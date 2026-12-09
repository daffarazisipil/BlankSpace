import { useEffect, useState } from 'react'
import type { DashboardTheme } from '../types/domain'

const STORAGE_KEY = 'rb-dashboard-theme-v2'

function readInitialTheme(): DashboardTheme {
  if (typeof window === 'undefined') return 'dark'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Ignore storage access restrictions
  }
  return 'dark'
}

export function useDashboardTheme() {
  const [theme, setTheme] = useState<DashboardTheme>(readInitialTheme)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  }
}
