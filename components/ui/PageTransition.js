'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function PageTransition({ children }) {
  const pathname = usePathname()

  useEffect(() => {
    // Trigger page transition animation
    document.body.style.opacity = '0'
    setTimeout(() => {
      document.body.style.transition = 'opacity 0.3s ease-in-out'
      document.body.style.opacity = '1'
    }, 50)
  }, [pathname])

  return (
    <div className="page-transition-wrapper" style={{
      animation: 'fadeIn 0.4s ease-out'
    }}>
      {children}
    </div>
  )
}

