'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { ThemeContext, type ThemeContextType } from './theme-context'

function getStoredTheme(): ThemeContextType['theme'] {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('android-handybook-theme') as ThemeContextType['theme'] | null
    if (stored) return stored
  }
  return 'light'
}

function useIsMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mounted = useIsMounted()
  const [theme, setTheme] = useState<ThemeContextType['theme']>(() => getStoredTheme())

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('android-handybook-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  if (!mounted) {
    return <div className="dark" style={{ visibility: 'hidden' }}>{children}</div>
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
