import { useState } from 'react'
import { Menu, Moon, Sun, LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { ROLE_LABELS } from '../../config/roles'

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { currentUser, profile, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="flex items-center justify-between border-b border-ferro-200 dark:border-ferro-800 bg-white dark:bg-ferro-900 px-4 py-3">
      <button
        className="rounded-lg p-2 text-ferro-500 hover:bg-ferro-100 dark:hover:bg-ferro-800 md:hidden"
        onClick={onMenuClick}
        aria-label="Abrir menú"
      >
        <Menu size={20} />
      </button>

      <div className="hidden md:block" />

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-ferro-500 hover:bg-ferro-100 dark:hover:bg-ferro-800"
          aria-label="Cambiar tema"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-ferro-100 dark:hover:bg-ferro-800"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/40 text-sm font-semibold text-orange-700 dark:text-orange-300">
              {(currentUser?.displayName || currentUser?.email || '?').charAt(0).toUpperCase()}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-medium text-ferro-800 dark:text-ferro-100">
                {currentUser?.displayName || currentUser?.email}
              </p>
              <p className="text-[11px] text-ferro-400">
                {profile ? ROLE_LABELS[profile.role] : ''}
              </p>
            </div>
            <ChevronDown size={14} className="text-ferro-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 overflow-hidden rounded-lg border border-ferro-200 dark:border-ferro-800 bg-white dark:bg-ferro-900 shadow-lg z-20">
              <button
                onClick={() => logout()}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <LogOut size={14} /> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
