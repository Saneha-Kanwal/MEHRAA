'use client'

import { useEffect } from 'react'

/**
 * ThemeInit Component
 * 
 * Initializes the theme from localStorage before React hydration.
 * This prevents flash of unstyled content (FOUC) and hydration mismatches.
 * 
 * This component runs on the client side only and doesn't render anything.
 */
export default function ThemeInit() {
  useEffect(() => {
    // Initialize theme from localStorage
    try {
      const theme = localStorage.getItem('theme') || 'light'
      const root = document.documentElement
      
      if (theme === 'dark') {
        root.setAttribute('data-theme', 'dark')
      } else {
        root.removeAttribute('data-theme')
      }
    } catch (e) {
      // Silently fail if localStorage is not available
    }
  }, [])

  // This component doesn't render anything
  return null
}

