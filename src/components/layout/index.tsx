import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Search, Moon, Sun, Menu, X, ChevronRight, Home } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useTheme } from '../../hooks/use-theme'
import { navigation } from '../../data/navigation'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/'
    return location.pathname.startsWith(href)
  }

  return (
    <>
      {searchOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSearchOpen(false)} />
      )}
      <aside 
        className={`
          fixed inset-y-0 z-50 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800
          lg:static lg:block
        `}
        style={{ 
          left: isOpen ? '0px' : '-18rem',
          transition: 'left 300ms',
          willChange: 'left'
        }}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-3 md:p-4 border-b border-slate-200 dark:border-slate-800">
            <Link to="/" className="flex items-center gap-2" onClick={onClose}>
              <BookOpen className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg text-slate-900 dark:text-white">
                Android Handbook
              </span>
            </Link>
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="p-3 md:p-4 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setSearchOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Search documentation...</span>
              <span className="sm:hidden">Search...</span>
              <kbd className="ml-auto text-xs bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded hidden sm:inline">Ctrl+K</kbd>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4 md:space-y-6">
            {navigation.map((section) => (
              <div key={section.title}>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 md:mb-2">
                  {section.title}
                </h3>
                <ul className="space-y-1">
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        onClick={onClose}
                        className={`
                          flex items-center gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-lg text-sm transition-colors
                          ${isActive(item.href)
                            ? 'bg-primary/10 text-primary font-medium'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }
                        `}
                      >
                        <span className="flex-1">{item.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="p-3 md:p-4 border-t border-slate-200 dark:border-slate-800 space-y-1 md:space-y-2">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? (
                <><Sun className="w-4 h-4" /> Light Mode</>
              ) : (
                <><Moon className="w-4 h-4" /> Dark Mode</>
              )}
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="text-xs">GH</span>
              GitHub
            </a>
          </div>
        </div>
      </aside>
    </>
  )
}

export function SearchModal() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            autoFocus
            placeholder="Search documentation..."
            className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder-slate-400"
          />
          <kbd className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-500 dark:text-slate-400">
            ESC
          </kbd>
        </div>
        <div className="p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search functionality coming soon. Use the sidebar navigation for now.
          </p>
        </div>
      </div>
    </div>
  )
}

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation()

  const getBreadcrumbs = () => {
    const path = location.pathname
    if (path === '/') return [{ title: 'Home', href: '/' }]

    const parts = path.split('/').filter(Boolean)
    const crumbs = [{ title: 'Home', href: '/' }]

    if (parts[0]?.startsWith('part')) {
      const partNum = parts[0].replace('part', '').replace('-', ' ')
      const partTitle = navigation.find(s => s.title.includes(partNum))?.title || parts[0]
      crumbs.push({ title: partTitle, href: '/' + parts[0] })
    }

    if (parts[1]) {
      const title = parts[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
      crumbs.push({ title, href: path })
    }

    return crumbs
  }

  const breadcrumbs = getBreadcrumbs()

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <nav className="hidden lg:flex items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <div key={crumb.href} className="flex items-center gap-2">
                {index > 0 && <ChevronRight className="w-4 h-4 text-slate-400" />}
                {index === breadcrumbs.length - 1 ? (
                  <span className="text-slate-900 dark:text-white font-medium">{crumb.title}</span>
                ) : (
                  <Link to={crumb.href} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                    {index === 0 && <Home className="w-4 h-4" />}
                    {index > 0 && crumb.title}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <SearchModal />
        </div>
      </div>
    </header>
  )
}

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [sidebarOpen])

  return (
    <div className="flex h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(prev => !prev)} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-3 md:px-4 py-4 md:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
