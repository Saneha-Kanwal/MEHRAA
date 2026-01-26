'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '../../lib/utils'

export default function OrderDetailAdminClient({ orderId }) {
  const router = useRouter()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  useEffect(() => {
    if (orderId) {
      fetchOrder()
    }
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setOrder(data.order)
      } else {
        setError(data.error?.message || 'Failed to load order')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (newStatus) => {
    if (!confirm(`Change order status to ${newStatus}?`)) {
      return
    }

    setUpdating(true)
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchOrder()
        alert('Order status updated successfully')
      } else {
        alert(data.error?.message || 'Failed to update order status')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    } finally {
      setUpdating(false)
    }
  }

  const handleDeleteClick = () => {
    setDeleteConfirm(true)
  }

  const handleDeleteCancel = () => {
    setDeleteConfirm(false)
  }

  const handleDeleteConfirm = async () => {
    setDeleting(true)
    setDeleteConfirm(false)

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Redirect to orders list after successful deletion
        router.push('/admin/orders')
      } else {
        alert(data.error?.message || 'Failed to delete order')
        setDeleting(false)
      }
    } catch (err) {
      alert('An error occurred while deleting the order.')
      setDeleting(false)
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

  const canUpdateToConfirmed = order.status === 'PENDING'
  const canUpdateToDelivered = order.status === 'CONFIRMED'

  return (
    <div>
      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="admin-delete-modal-overlay" onClick={handleDeleteCancel}>
          <div className="admin-delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-delete-modal-header">
              <div className="admin-delete-modal-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </div>
              <h3 className="admin-delete-modal-title">Delete Order</h3>
            </div>
            <div className="admin-delete-modal-content">
              <p className="admin-delete-modal-message">
                Are you sure you want to delete order <strong>{order?.orderNumber}</strong>?
              </p>
              <p className="admin-delete-modal-warning">
                This action cannot be undone. The order and all its items will be permanently deleted from the database.
              </p>
            </div>
            <div className="admin-delete-modal-actions">
              <button
                type="button"
                className="admin-delete-modal-cancel-btn"
                onClick={handleDeleteCancel}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-delete-modal-confirm-btn"
                onClick={handleDeleteConfirm}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="admin-delete-spinner">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    <span>Delete Order</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="row">
        <div className="col-md-8">
        <div className="card mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="h5 mb-1">Order #{order.orderNumber}</h3>
                <p className="text-muted mb-0">
                  Placed on{' '}
                  {new Date(order.createdAt).toLocaleDateString('en-PK', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div>
                <span
                  className={`badge ${
                    order.status === 'DELIVERED'
                      ? 'bg-success'
                      : order.status === 'CONFIRMED'
                      ? 'bg-primary'
                      : 'bg-warning'
                  }`}
                  style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}
                >
                  {order.status}
                </span>
              </div>
            </div>

            <hr />

            <h4 className="h5 mb-3">Customer Information</h4>
            <div className="row mb-3">
              <div className="col-md-6">
                <p className="mb-1">
                  <strong>Name:</strong> {order.user?.name || 'N/A'}
                </p>
                <p className="mb-1">
                  <strong>Email:</strong> {order.user?.email || 'N/A'}
                </p>
              </div>
            </div>

            <h4 className="h5 mb-3">Delivery Information</h4>
            <div className="row mb-3">
              <div className="col-md-6">
                <p className="mb-1">
                  <strong>Name:</strong> {order.deliveryName}
                </p>
                <p className="mb-1">
                  <strong>Phone:</strong> {order.deliveryPhone}
                </p>
                <p className="mb-0">
                  <strong>Address:</strong> {order.deliveryAddress}
                </p>
              </div>
            </div>

            <hr />

            <h4 className="h5 mb-3">Order Items</h4>
            <div className="list-group mb-4">
              {order.items?.map((item) => (
                <div key={item.id} className="list-group-item">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      <div className="fw-bold">{item.product?.title || 'Product'}</div>
                      <small className="text-muted">
                        Size: {item.variation?.size} | Color: {item.variation?.color} | Quantity: {item.quantity}
                      </small>
                    </div>
                    <div className="col-md-6 text-end">
                      <div>{formatCurrency(item.subtotal)}</div>
                      <small className="text-muted">
                        {formatCurrency(item.priceAtPurchase)} each
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal:</span>
                  <span>
                    {formatCurrency(
                      parseFloat(order.totalAmount) - parseFloat(order.shippingCharges)
                    )}
                  </span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping:</span>
                  <span>{formatCurrency(order.shippingCharges)}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between">
                  <strong>Total:</strong>
                  <strong className="h5 mb-0">{formatCurrency(order.totalAmount)}</strong>
                </div>
              </div>
            </div>

            <div className="alert alert-info" role="alert">
              <strong>Payment Method:</strong> Cash on Delivery (COD)
            </div>
          </div>
        </div>

        <Link href="/admin/orders" className="btn btn-outline-secondary">
          Back to Orders
        </Link>
      </div>
      <div className="col-md-4">
        <div className="card">
          <div className="card-body">
            <h5 className="card-title mb-3">Update Order Status</h5>
            <div className="d-grid gap-2">
              {canUpdateToConfirmed && (
                <button
                  className="btn btn-primary"
                  onClick={() => handleStatusUpdate('CONFIRMED')}
                  disabled={updating}
                >
                  Mark as Confirmed
                </button>
              )}
              {canUpdateToDelivered && (
                <button
                  className="btn btn-success"
                  onClick={() => handleStatusUpdate('DELIVERED')}
                  disabled={updating}
                >
                  Mark as Delivered
                </button>
              )}
              {!canUpdateToConfirmed && !canUpdateToDelivered && (
                <p className="text-muted mb-0">
                  Order is already {order.status.toLowerCase()}.
                </p>
              )}
            </div>
            <hr className="my-3" />
            <div className="d-grid">
              <button
                className="btn btn-danger"
                onClick={handleDeleteClick}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="admin-delete-spinner me-2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Deleting...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                    Delete Order
                  </>
                )}
              </button>
            </div>
            <div className="mt-3">
              <small className="text-muted">
                Status flow: PENDING → CONFIRMED → DELIVERED
              </small>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}

