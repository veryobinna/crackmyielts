'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'

interface ThemeToggleProps {
  compact?: boolean
}

export default function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center justify-center rounded-full transition-colors ${
        isDark
          ? 'border border-gray-700 bg-gray-900 text-gray-100 hover:bg-gray-800'
          : 'border border-gray-200 bg-white text-text hover:bg-gray-50'
      } ${
        compact ? 'h-10 w-10' : 'gap-2 px-4 py-2'
      }`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {!compact && <span className="text-sm">{isDark ? 'Light' : 'Night'}</span>}
    </button>
  )
}
