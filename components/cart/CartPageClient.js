'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import CartItem from './CartItem'
import { formatCurrency, calculateCartTotals } from '../../lib/utils'

export default function CartPageClient() {
  const router = useRouter()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart')
      const data = await response.json()

      if (response.ok && data.success) {
        setCart(data.cart)
      } else {
        if (response.status === 401) {
          router.push('/login?redirect=/cart')
        } else {
          setError(data.error?.message || 'Failed to load cart')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateQuantity = async (itemId, quantity) => {
    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchCart()
      } else {
        alert(data.error?.message || 'Failed to update item')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    }
  }

  const handleRemoveItem = async (itemId) => {
    if (!confirm('Are you sure you want to remove this item from your cart?')) {
      return
    }

    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchCart()
      } else {
        alert(data.error?.message || 'Failed to remove item')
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
      <div className="empty-cart-container">
        <div className="empty-cart-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
        </div>
        <h3 className="empty-cart-title">Your Cart is Empty</h3>
        <p className="empty-cart-message">
          Looks like you haven't added any items to your cart yet. Start shopping to fill it up!
        </p>
        <a href="/products" className="btn-empty-cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <span>Continue Shopping</span>
        </a>
      </div>
    )
  }

  const totals = calculateCartTotals(cart.items, cart.shippingCharges || 0)

  return (
    <div className="row g-4">
      {/* Cart Items Section */}
      <div className="col-12 col-lg-8 col-md-7">
        <div className="cart-section-card">
          <div className="cart-section-header">
            <div className="d-flex align-items-center gap-3">
              <div className="cart-icon-wrapper">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
              </div>
              <div>
                <h2 className="cart-section-title">
                  Shopping Cart
                </h2>
                <p className="cart-section-subtitle">
                  {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'} in your cart
                </p>
              </div>
            </div>
          </div>
          <div className="cart-items-container">
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Order Summary Section */}
      <div className="col-12 col-lg-4 col-md-5">
        <div className="order-summary-card sticky-top">
          <div className="order-summary-header">
            <div className="d-flex align-items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
              <h3 className="order-summary-title">Order Summary</h3>
            </div>
          </div>
          
          <div className="order-summary-body">
            {/* Order Details */}
            <div className="order-details">
              <div className="order-detail-row">
                <span className="order-detail-label">Subtotal</span>
                <span className="order-detail-value">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="order-detail-row">
                <span className="order-detail-label">Shipping</span>
                <span className="order-detail-value">{formatCurrency(totals.shippingCharges)}</span>
              </div>
            </div>

            {/* Divider */}
            <div className="order-summary-divider"></div>

            {/* Total */}
            <div className="order-total">
              <span className="order-total-label">Total</span>
              <span className="order-total-value">{formatCurrency(totals.total)}</span>
            </div>

            {/* Action Buttons */}
            <div className="order-summary-actions">
              <button
                className="btn-checkout"
                onClick={() => router.push('/checkout')}
              >
                <span>Proceed to Checkout</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
              <a 
                href="/products" 
                className="btn-continue-shopping"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>Continue Shopping</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

