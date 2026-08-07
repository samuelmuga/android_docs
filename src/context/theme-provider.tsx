'use client'

import { useEffect, useState } from 'react'
import { ThemeContext, type ThemeContextType } from './theme-context'

function getStoredTheme(): ThemeContextType['theme'] {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('android-handybook-theme') as ThemeContextType['theme'] | null
    if (stored) return stored
  }
  return 'light'
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeContextType['theme']>(() => getStoredTheme())

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('android-handybook-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
