'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import CheckoutForm from './CheckoutForm'
import OrderSummary from './OrderSummary'
import { formatCurrency, calculateCartTotals } from '../../lib/utils'

export default function CheckoutPageClient() {
  const router = useRouter()
  const [cart, setCart] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [cartRes, userRes] = await Promise.all([
        fetch('/api/cart'),
        fetch('/api/auth/me'),
      ])

      const cartData = await cartRes.json()
      const userData = await userRes.json()

      if (!cartRes.ok || !cartData.success) {
        if (cartRes.status === 401) {
          router.push('/login?redirect=/checkout')
          return
        }
        setError(cartData.error?.message || 'Failed to load cart')
        return
      }

      if (!userRes.ok || !userData.success) {
        if (userRes.status === 401) {
          router.push('/login?redirect=/checkout')
          return
        }
        setError(userData.error?.message || 'Failed to load user data')
        return
      }

      setCart(cartData.cart)
      setUser(userData.user)
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (formData) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        router.push(`/checkout/success?orderId=${data.order.id}`)
      } else {
        alert(data.error?.message || 'Failed to place order')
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

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="text-center py-5">
        <p className="text-muted mb-4">Your cart is empty.</p>
        <a href="/products" className="btn btn-primary">
          Continue Shopping
        </a>
      </div>
    )
  }

  const totals = calculateCartTotals(cart.items, cart.shippingCharges || 0)

  return (
    <div className="row">
      <div className="col-md-8">
        <CheckoutForm user={user} onSubmit={handleSubmit} />
      </div>
      <div className="col-md-4">
        <OrderSummary cart={cart} totals={totals} />
      </div>
    </div>
  )
}

