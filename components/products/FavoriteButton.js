'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'mehraa_favorites'

export default function FavoriteButton({ productId, productTitle }) {
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const ids = raw ? JSON.parse(raw) : []
      setIsFavorite(Array.isArray(ids) && ids.includes(productId))
    } catch (_error) {
      setIsFavorite(false)
    }
  }, [productId])

  const toggleFavorite = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const ids = raw ? JSON.parse(raw) : []
      const safeIds = Array.isArray(ids) ? ids : []
      const nextIds = safeIds.includes(productId)
        ? safeIds.filter((id) => id !== productId)
        : [...safeIds, productId]

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds))
      setIsFavorite(nextIds.includes(productId))
    } catch (_error) {
      // no-op fallback for blocked storage
    }
  }

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      className={`favorite-btn ${isFavorite ? 'active' : ''}`}
      aria-label={isFavorite ? `Remove ${productTitle} from favorites` : `Add ${productTitle} to favorites`}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
        <path d="m12 21-1.8-1.65C5.2 14.8 2 11.9 2 8.36 2 5.5 4.24 3.25 7.1 3.25c1.62 0 3.18.75 4.2 1.93a5.61 5.61 0 0 1 4.2-1.93C18.36 3.25 20.6 5.5 20.6 8.36c0 3.55-3.2 6.45-8.2 10.99L12 21Z" />
      </svg>
    </button>
  )
}

