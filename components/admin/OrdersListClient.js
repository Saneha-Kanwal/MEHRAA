'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { formatCurrency } from '../../lib/utils'

export default function OrdersListClient() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })
  const [statusFilter, setStatusFilter] = useState('')
  const [deletingOrderId, setDeletingOrderId] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => {
    fetchOrders(1, statusFilter)
  }, [statusFilter])

  const fetchOrders = async (page, status) => {
    try {
      const params = new URLSearchParams()
      params.append('page', page)
      params.append('limit', '20')
      if (status) {
        params.append('status', status)
      }

      const response = await fetch(`/api/admin/orders?${params.toString()}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setOrders(data.orders || [])
        setPagination(data.pagination || {})
      } else {
        setError(data.error?.message || 'Failed to load orders')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage) => {
    fetchOrders(newPage, statusFilter)
  }

  const handleStatusFilter = (status) => {
    setStatusFilter(status)
    setLoading(true)
  }

  const handleDeleteClick = (orderId, orderNumber) => {
    setDeleteConfirm({ orderId, orderNumber })
  }

  const handleDeleteCancel = () => {
    setDeleteConfirm(null)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return

    const { orderId } = deleteConfirm
    setDeletingOrderId(orderId)
    setDeleteConfirm(null)

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Remove the order from the list
        setOrders((prevOrders) => prevOrders.filter((order) => order.id !== orderId))
        
        // Update pagination total
        setPagination((prev) => ({
          ...prev,
          total: prev.total - 1,
        }))

        // If current page becomes empty and not on first page, go to previous page
        if (orders.length === 1 && pagination.page > 1) {
          fetchOrders(pagination.page - 1, statusFilter)
        } else if (orders.length > 1) {
          // Refresh current page to update the list
          fetchOrders(pagination.page, statusFilter)
        }
      } else {
        setError(data.error?.message || 'Failed to delete order')
      }
    } catch (err) {
      setError('An error occurred while deleting the order.')
    } finally {
      setDeletingOrderId(null)
    }
  }

  if (loading && orders.length === 0) {
    return (
      <div className="admin-orders-loading">
        <div className="admin-loading-spinner">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        </div>
        <p className="admin-loading-text">Loading orders...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-orders-error">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p className="admin-error-text">{error}</p>
      </div>
    )
  }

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
                Are you sure you want to delete order <strong>{deleteConfirm.orderNumber}</strong>?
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
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Delete Order</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-orders-filter-container">
        <div className="admin-orders-filter-buttons">
          <button
            type="button"
            className={`admin-order-filter-btn ${statusFilter === '' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
            <span>All Orders</span>
            {statusFilter === '' && pagination.total > 0 && (
              <span className="admin-filter-badge">{pagination.total}</span>
            )}
          </button>
          <button
            type="button"
            className={`admin-order-filter-btn ${statusFilter === 'PENDING' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('PENDING')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>Pending</span>
          </button>
          <button
            type="button"
            className={`admin-order-filter-btn ${statusFilter === 'CONFIRMED' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('CONFIRMED')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>Confirmed</span>
          </button>
          <button
            type="button"
            className={`admin-order-filter-btn ${statusFilter === 'DELIVERED' ? 'active' : ''}`}
            onClick={() => handleStatusFilter('DELIVERED')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
            </svg>
            <span>Delivered</span>
          </button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="admin-orders-empty">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
          </svg>
          <p className="admin-empty-text">No orders found.</p>
        </div>
      ) : (
        <>
          <div className="admin-orders-table-wrapper">
            <div className="admin-orders-table-container">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th className="admin-orders-th">Order Number</th>
                    <th className="admin-orders-th">Customer</th>
                    <th className="admin-orders-th">Status</th>
                    <th className="admin-orders-th">Total</th>
                    <th className="admin-orders-th">Date</th>
                    <th className="admin-orders-th admin-orders-th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="admin-orders-row">
                      <td className="admin-orders-td">
                        <span className="admin-order-number">{order.orderNumber}</span>
                      </td>
                      <td className="admin-orders-td">
                        <div className="admin-order-customer">
                          <div className="admin-customer-name">{order.user?.name || 'N/A'}</div>
                          <div className="admin-customer-email">{order.user?.email || ''}</div>
                        </div>
                      </td>
                      <td className="admin-orders-td">
                        <span
                          className={`admin-order-status admin-order-status-${
                            order.status === 'DELIVERED'
                              ? 'delivered'
                              : order.status === 'CONFIRMED'
                              ? 'confirmed'
                              : 'pending'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="admin-orders-td">
                        <span className="admin-order-total">{formatCurrency(order.totalAmount)}</span>
                      </td>
                      <td className="admin-orders-td">
                        <span className="admin-order-date">
                          {new Date(order.createdAt).toLocaleDateString('en-PK', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </td>
                      <td className="admin-orders-td admin-orders-td-actions">
                        <div className="admin-order-actions-group">
                          <Link href={`/admin/orders/${order.id}`} className="admin-order-view-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            <span>View</span>
                          </Link>
                          <button
                            type="button"
                            className="admin-order-delete-btn"
                            onClick={() => handleDeleteClick(order.id, order.orderNumber)}
                            disabled={deletingOrderId === order.id}
                          >
                            {deletingOrderId === order.id ? (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="admin-delete-spinner">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                              </svg>
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                              </svg>
                            )}
                            <span>{deletingOrderId === order.id ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination.totalPages > 1 && (
            <nav aria-label="Order pagination" className="admin-orders-pagination">
              <div className="admin-orders-pagination-content">
                <button
                  className={`admin-pagination-btn ${pagination.page === 1 ? 'disabled' : ''}`}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                  <span>Previous</span>
                </button>
                <div className="admin-pagination-pages">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      className={`admin-pagination-page ${pagination.page === page ? 'active' : ''}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  className={`admin-pagination-btn ${pagination.page === pagination.totalPages ? 'disabled' : ''}`}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                >
                  <span>Next</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  )
}

