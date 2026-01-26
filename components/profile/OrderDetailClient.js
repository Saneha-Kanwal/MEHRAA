'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '../../lib/utils'

export default function OrderDetailClient({ orderId }) {
  const router = useRouter()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (orderId) {
      fetchOrder()
    }
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setOrder(data.order)
      } else {
        if (response.status === 401) {
          router.push('/login?redirect=/profile/orders')
        } else if (response.status === 404) {
          setError('Order not found')
        } else {
          setError(data.error?.message || 'Failed to load order')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDelivery = async () => {
    if (!confirm('Have you received this order? This will mark it as delivered.')) {
      return
    }

    try {
      const response = await fetch(`/api/orders/${orderId}/confirm-delivery`, {
        method: 'PUT',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchOrder()
        alert('Delivery confirmed!')
      } else {
        alert(data.error?.message || 'Failed to confirm delivery')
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

  if (!order) {
    return null
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        )
      case 'CONFIRMED':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        )
      case 'DELIVERED':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 6L9 17l-5-5"></path>
          </svg>
        )
      default:
        return null
    }
  }

  const getProductImage = (product) => {
    if (product?.images && product.images.length > 0) {
      return product.images[0].url
    }
    // Placeholder images
    const placeholders = [
      'https://images.unsplash.com/photo-1594633313593-bab3825d0caf?w=400&h=500&fit=crop&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=500&fit=crop&q=80',
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&h=500&fit=crop&q=80',
    ]
    const index = product?.id ? parseInt(product.id.replace(/-/g, '').substring(0, 8), 16) % placeholders.length : 0
    return placeholders[index]
  }

  return (
    <div className="order-detail-content">
      <div className="row g-4">
        {/* Main Order Details */}
        <div className="col-12 col-lg-8">
          {/* Order Header Card */}
          <div className="order-detail-header-card">
            <div className="order-detail-header-content">
              <div className="order-detail-header-left">
                <div className="order-detail-number-section">
                  <div className="order-detail-number-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                    </svg>
                  </div>
                  <div>
                    <h2 className="order-detail-number">Order {order.orderNumber}</h2>
                    <p className="order-detail-date">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              </div>
              <div className={`order-detail-status-badge order-detail-status-${order.status.toLowerCase()}`}>
                {getStatusIcon(order.status)}
                <span>{order.status}</span>
              </div>
            </div>
          </div>

          {/* Order Items Card */}
          <div className="order-detail-items-card">
            <div className="order-detail-section-header">
              <h3 className="order-detail-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                </svg>
                <span>Order Items</span>
              </h3>
            </div>
            <div className="order-detail-items-list">
              {order.items.map((item) => (
                <div key={item.id} className="order-detail-item">
                  <div className="order-detail-item-image">
                    <img
                      src={getProductImage(item.product)}
                      alt={item.product.title}
                      className="order-detail-item-img"
                    />
                  </div>
                  <div className="order-detail-item-info">
                    <h4 className="order-detail-item-title">{item.product.title}</h4>
                    <div className="order-detail-item-meta">
                      <span className="order-detail-item-size">Size: {item.variation.size}</span>
                      <span className="order-detail-item-separator">•</span>
                      <span className="order-detail-item-color">Color: {item.variation.color}</span>
                      <span className="order-detail-item-separator">•</span>
                      <span className="order-detail-item-quantity">Qty: {item.quantity}</span>
                    </div>
                    <div className="order-detail-item-price-info">
                      <span className="order-detail-item-unit-price">{formatCurrency(item.priceAtPurchase)} each</span>
                    </div>
                  </div>
                  <div className="order-detail-item-total">
                    <div className="order-detail-item-total-amount">{formatCurrency(item.subtotal)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Information Card */}
          <div className="order-detail-delivery-card">
            <div className="order-detail-section-header">
              <h3 className="order-detail-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>Delivery Information</span>
              </h3>
            </div>
            <div className="order-detail-delivery-info">
              <div className="order-detail-delivery-item">
                <div className="order-detail-delivery-label">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>Name</span>
                </div>
                <div className="order-detail-delivery-value">{order.deliveryName}</div>
              </div>
              <div className="order-detail-delivery-item">
                <div className="order-detail-delivery-label">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                  <span>Phone</span>
                </div>
                <div className="order-detail-delivery-value">{order.deliveryPhone}</div>
              </div>
              <div className="order-detail-delivery-item">
                <div className="order-detail-delivery-label">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span>Address</span>
                </div>
                <div className="order-detail-delivery-value">{order.deliveryAddress}</div>
              </div>
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="order-detail-payment-card">
            <div className="order-detail-payment-content">
              <div className="order-detail-payment-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                  <line x1="1" y1="10" x2="23" y2="10"></line>
                </svg>
              </div>
              <div>
                <div className="order-detail-payment-label">Payment Method</div>
                <div className="order-detail-payment-method">Cash on Delivery (COD)</div>
              </div>
            </div>
          </div>

          {/* Confirm Delivery Button */}
          {order.status === 'CONFIRMED' && (
            <div className="order-detail-actions">
              <button
                className="btn-confirm-delivery"
                onClick={handleConfirmDelivery}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5"></path>
                </svg>
                <span>Confirm Delivery</span>
              </button>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="col-12 col-lg-4">
          <div className="order-detail-summary-card sticky-top">
            <div className="order-detail-summary-header">
              <h3 className="order-detail-summary-title">Order Summary</h3>
            </div>
            <div className="order-detail-summary-body">
              <div className="order-detail-summary-row">
                <span className="order-detail-summary-label">Subtotal</span>
                <span className="order-detail-summary-value">
                  {formatCurrency(parseFloat(order.totalAmount) - parseFloat(order.shippingCharges))}
                </span>
              </div>
              <div className="order-detail-summary-row">
                <span className="order-detail-summary-label">Shipping</span>
                <span className="order-detail-summary-value">{formatCurrency(order.shippingCharges)}</span>
              </div>
              <div className="order-detail-summary-divider"></div>
              <div className="order-detail-summary-total">
                <span className="order-detail-summary-total-label">Total</span>
                <span className="order-detail-summary-total-value">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

