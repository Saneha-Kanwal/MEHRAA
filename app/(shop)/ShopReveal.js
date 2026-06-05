'use client'

import { useEffect, useRef } from 'react'

/**
 * Scroll-reveal wrapper. Toggles `shop-reveal--in` when entering the viewport (once).
 */
export function ShopReveal({ children, className = '', style }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('shop-reveal--in')
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('shop-reveal--in')
          io.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`shop-reveal${className ? ` ${className}` : ''}`} style={style}>
      {children}
    </div>
  )
}
