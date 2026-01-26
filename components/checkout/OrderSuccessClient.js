'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '../../lib/utils'

export default function OrderSuccessClient({ orderId }) {
  const router = useRouter()
  const [orderData, setOrderData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (orderId) {
      fetch(`/api/orders/${orderId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setOrderData(data.order)
          } else {
            router.push('/')
          }
        })
        .catch(() => {
          router.push('/')
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      router.push('/')
    }
  }, [orderId, router])

  if (loading || !orderData) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-8">
        <div className="card shadow">
          <div className="card-body text-center p-5">
            <div className="mb-4">
              <div className="display-1 text-success">✓</div>
            </div>
            <h1 className="h2 mb-3">Order Placed Successfully!</h1>
            <p className="lead text-muted mb-4">
              Thank you for your order. We'll process it and deliver it to you soon.
            </p>

            <div className="card bg-light mb-4">
              <div className="card-body">
                <h3 className="h5 mb-3">Order Details</h3>
                <div className="row text-start">
                  <div className="col-md-6 mb-2">
                    <strong>Order Number:</strong> {orderData.orderNumber}
                  </div>
                  <div className="col-md-6 mb-2">
                    <strong>Status:</strong>{' '}
                    <span className={`badge ${
                      orderData.status === 'DELIVERED' ? 'bg-success' :
                      orderData.status === 'CONFIRMED' ? 'bg-primary' :
                      'bg-warning'
                    }`}>
                      {orderData.status}
                    </span>
                  </div>
                  <div className="col-md-6 mb-2">
                    <strong>Total Amount:</strong> {formatCurrency(orderData.totalAmount)}
                  </div>
                  <div className="col-md-6 mb-2">
                    <strong>Shipping:</strong> {formatCurrency(orderData.shippingCharges)}
                  </div>
                  <div className="col-12 mb-2">
                    <strong>Delivery Address:</strong> {orderData.deliveryAddress}
                  </div>
                  <div className="col-12 mb-2">
                    <strong>Contact:</strong> {orderData.deliveryPhone}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="h5 mb-3">Order Items</h4>
              <div className="list-group">
                {orderData.items?.map((item) => {
                  const product = item.product
                  return (
                    <div key={item.id} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <div className="fw-bold">{product?.title || 'Product'}</div>
                          <small className="text-muted">
                            {item.variation?.size} | {item.variation?.color} x {item.quantity}
                          </small>
                        </div>
                        <div className="text-end">
                          <div>{formatCurrency(item.subtotal)}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="alert alert-info" role="alert">
              <strong>Payment Method:</strong> Cash on Delivery (COD)
              <br />
              <small>You will pay when you receive your order.</small>
            </div>

            <div className="d-flex gap-2 justify-content-center">
              <Link href="/profile/orders" className="btn btn-primary">
                View My Orders
              </Link>
              <Link href="/products" className="btn btn-outline-primary">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

