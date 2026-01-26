'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProductForm from './ProductForm'

export default function ProductFormClient({ productId }) {
  const router = useRouter()
  const [product, setProduct] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [productId])

  const fetchData = async () => {
    try {
      const [categoriesRes, productRes] = await Promise.all([
        fetch('/api/admin/categories'),
        productId ? fetch(`/api/admin/products/${productId}`) : Promise.resolve(null),
      ])

      const categoriesData = await categoriesRes.json()
      if (categoriesRes.ok && categoriesData.success) {
        setCategories(categoriesData.categories || [])
      }

      if (productId && productRes) {
        const productData = await productRes.json()
        if (productRes.ok && productData.success) {
          setProduct(productData.product)
        } else {
          setError(productData.error?.message || 'Failed to load product')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (formData) => {
    try {
      const url = productId
        ? `/api/admin/products/${productId}`
        : '/api/admin/products'
      const method = productId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        body: formData,
      })

      const data = await response.json()

      if (response.ok && data.success) {
        router.push('/admin/products')
        router.refresh()
      } else {
        alert(data.error?.message || 'Failed to save product')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    )
  }

  return (
    <ProductForm
      product={product}
      categories={categories}
      onSubmit={handleSubmit}
    />
  )
}

