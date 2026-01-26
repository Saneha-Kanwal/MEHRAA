'use client'

import { useState, useEffect } from 'react'

/**
 * ThemeToggle Component
 * 
 * Provides a button to toggle between light and dark themes.
 * The theme preference is saved in localStorage and persists across page reloads.
 * 
 * Features:
 * - Syncs with system preference on first visit
 * - Prevents flash of unstyled content (FOUC)
 * - Smooth theme transitions
 */
export default function ThemeToggle() {
  // Initialize theme state - will be set from localStorage in useEffect
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Mark component as mounted to prevent hydration mismatch
    setMounted(true)
    
    // Get theme from localStorage or system preference
    const getInitialTheme = () => {
      try {
        // Check localStorage first
        const savedTheme = localStorage.getItem('theme')
        if (savedTheme === 'dark' || savedTheme === 'light') {
          return savedTheme
        }
        
        // If no saved theme, check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          return 'dark'
        }
        
        // Default to light
        return 'light'
      } catch (e) {
        // If localStorage is not available, default to light
        return 'light'
      }
    }

    const initialTheme = getInitialTheme()
    setTheme(initialTheme)
    applyTheme(initialTheme)
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemThemeChange = (e) => {
      // Only apply system theme if user hasn't manually set a preference
      if (!localStorage.getItem('theme')) {
        const newTheme = e.matches ? 'dark' : 'light'
        setTheme(newTheme)
        applyTheme(newTheme)
      }
    }
    
    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemThemeChange)
    } else if (mediaQuery.addListener) {
      // Fallback for older browsers
      mediaQuery.addListener(handleSystemThemeChange)
    }
    
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleSystemThemeChange)
      } else {
        mediaQuery.removeListener(handleSystemThemeChange)
      }
    }
  }, [])

  /**
   * Apply theme to the document root
   * @param {string} newTheme - 'light' or 'dark'
   */
  const applyTheme = (newTheme) => {
    const root = document.documentElement
    if (newTheme === 'dark') {
      root.setAttribute('data-theme', 'dark')
    } else {
      root.removeAttribute('data-theme')
    }
  }

  /**
   * Toggle between light and dark themes
   */
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    
    try {
      localStorage.setItem('theme', newTheme)
    } catch (e) {
      // Silently fail if localStorage is not available
    }
    
    applyTheme(newTheme)
  }

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <button
        className="btn btn-outline-secondary btn-sm theme-toggle-btn"
        aria-label="Toggle theme"
        style={{
          padding: '0.5rem 0.75rem',
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '40px',
          height: '40px',
          transition: 'all var(--transition-fast)'
        }}
      >
        <span style={{ fontSize: '1.125rem', lineHeight: 1 }}>🌙</span>
      </button>
    )
  }

  return (
    <button
      className="btn btn-outline-secondary btn-sm theme-toggle-btn"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      style={{
        padding: '0.5rem 0.75rem',
        borderRadius: 'var(--radius-md)',
        border: '2px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '40px',
        height: '40px',
        transition: 'all var(--transition-fast)'
      }}
    >
      <span style={{ fontSize: '1.125rem', lineHeight: 1 }}>
        {theme === 'light' ? '🌙' : '☀️'}
      </span>
    </button>
  )
}

