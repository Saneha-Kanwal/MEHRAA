'use client'

import { useEffect, useMemo, useState } from 'react'
import ProductCard from '../../../components/products/ProductCard'

const STORAGE_KEY = 'mehraa_favorites'

export default function FavoritesPage() {
  const [favoriteIds, setFavoriteIds] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const ids = raw ? JSON.parse(raw) : []
      setFavoriteIds(Array.isArray(ids) ? ids : [])
    } catch (_error) {
      setFavoriteIds([])
    }
  }, [])

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch('/api/products?limit=100')
        const data = await res.json()
        setProducts(data?.products || [])
      } catch (_error) {
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  const favorites = useMemo(
    () => products.filter((p) => favoriteIds.includes(p.id)),
    [products, favoriteIds]
  )

  if (loading) {
    return <section className="section"><div className="container"><p>Loading favourites...</p></div></section>
  }

  return (
    <section className="section products-section" style={{ paddingTop: '2rem' }}>
      <div className="container-fluid px-0">
        <div className="section-title text-start mb-3 px-2">
          <h1 className="mb-1">Favourite Items</h1>
          <p className="mb-0">Your saved picks in one place.</p>
        </div>

        {favorites.length === 0 ? (
          <div className="px-2">
            <p>No favourite products yet.</p>
          </div>
        ) : (
          <div className="row g-2 mb-3 mx-0">
            {favorites.map((product) => (
              <div key={product.id} className="col-6 col-md-4 product-grid-col">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

