'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminDashboardClient() {
  const router = useRouter()
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalCategories: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  /**
   * Fetch Dashboard Statistics
   * 
   * This function fetches statistics for the admin dashboard.
   * It uses pagination totals to get accurate counts of all products, orders, and categories.
   * 
   * IMPORTANT: We use pagination.total instead of array.length because:
   * - API endpoints return paginated results (default 20 items per page)
   * - array.length only counts items on the current page
   * - pagination.total gives the actual total count from the database
   */
  const fetchStats = async () => {
    try {
      /**
       * Fetch all three API endpoints in parallel for better performance
       * 
       * We fetch:
       * 1. Products API - to get total products count
       * 2. Orders API - to get total orders and pending orders count
       * 3. Categories API - to get total categories count
       * 
       * Using Promise.all() makes all requests simultaneously instead of one after another
       */
      const [productsRes, ordersRes, categoriesRes, pendingOrdersRes] = await Promise.all([
        fetch('/api/admin/products?limit=1'), // Fetch with limit=1 to get pagination.total quickly
        fetch('/api/admin/orders?limit=1'),    // Fetch with limit=1 to get pagination.total quickly
        fetch('/api/admin/categories'),       // Categories API (usually small, no pagination needed)
        fetch('/api/admin/orders?status=PENDING&limit=1'), // Fetch pending orders count
      ])

      // Parse JSON responses
      const productsData = await productsRes.json()
      const ordersData = await ordersRes.json()
      const categoriesData = await categoriesRes.json()
      const pendingOrdersData = await pendingOrdersRes.json()

      /**
       * Update Total Products Count
       * 
       * Use pagination.total instead of products.length
       * pagination.total gives the actual total count from database
       * products.length only counts items on the current page (max 20)
       */
      if (productsRes.ok && productsData.success) {
        setStats((prev) => ({
          ...prev,
          // Use pagination.total for accurate count (not products.length which is paginated)
          totalProducts: productsData.pagination?.total || 0,
        }))
      }

      /**
       * Update Orders Statistics
       * 
       * Use pagination.total for accurate counts
       * - totalOrders: Total count of all orders
       * - pendingOrders: Total count of orders with PENDING status
       */
      if (ordersRes.ok && ordersData.success) {
        setStats((prev) => ({
          ...prev,
          // Use pagination.total for accurate count (not orders.length which is paginated)
          totalOrders: ordersData.pagination?.total || 0,
        }))
      }

      /**
       * Update Pending Orders Count
       * 
       * Fetch pending orders separately to get accurate count
       * This ensures we get the total count of pending orders, not just from first page
       */
      if (pendingOrdersRes.ok && pendingOrdersData.success) {
        setStats((prev) => ({
          ...prev,
          // Use pagination.total for accurate pending orders count
          pendingOrders: pendingOrdersData.pagination?.total || 0,
        }))
      }

      /**
       * Update Total Categories Count
       * 
       * Categories API typically returns all categories (no pagination)
       * But we check for both array length and any pagination total if it exists
       */
      if (categoriesRes.ok && categoriesData.success) {
        setStats((prev) => ({
          ...prev,
          // Use pagination.total if available, otherwise use array length
          totalCategories: categoriesData.pagination?.total || categoriesData.categories?.length || 0,
        }))
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-dashboard-loading">
        <div className="admin-loading-spinner">
          <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v4m0 12v4m8-8h4M0 12h4m15.32-6.32l-2.83 2.83M6.51 17.49l-2.83 2.83M17.49 6.51l2.83-2.83M6.51 6.51l-2.83-2.83"></path>
          </svg>
        </div>
        <p className="admin-loading-text">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="admin-dashboard-container">
      {/* Stats Cards */}
      <div className="admin-stats-grid">
        {/* Total Products Card */}
        <div className="admin-stat-card admin-stat-card-products">
          <div className="admin-stat-card-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
          </div>
          <div className="admin-stat-card-content">
            <h3 className="admin-stat-card-label">Total Products</h3>
            <h2 className="admin-stat-card-value">{stats.totalProducts}</h2>
          </div>
          <div className="admin-stat-card-decoration"></div>
        </div>

        {/* Total Orders Card */}
        <div className="admin-stat-card admin-stat-card-orders">
          <div className="admin-stat-card-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
            </svg>
          </div>
          <div className="admin-stat-card-content">
            <h3 className="admin-stat-card-label">Total Orders</h3>
            <h2 className="admin-stat-card-value">{stats.totalOrders}</h2>
          </div>
          <div className="admin-stat-card-decoration"></div>
        </div>

        {/* Pending Orders Card */}
        <div className="admin-stat-card admin-stat-card-pending">
          <div className="admin-stat-card-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div className="admin-stat-card-content">
            <h3 className="admin-stat-card-label">Pending Orders</h3>
            <h2 className="admin-stat-card-value">{stats.pendingOrders}</h2>
          </div>
          <div className="admin-stat-card-decoration"></div>
        </div>

        {/* Categories Card */}
        <div className="admin-stat-card admin-stat-card-categories">
          <div className="admin-stat-card-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </div>
          <div className="admin-stat-card-content">
            <h3 className="admin-stat-card-label">Categories</h3>
            <h2 className="admin-stat-card-value">{stats.totalCategories}</h2>
          </div>
          <div className="admin-stat-card-decoration"></div>
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="admin-actions-section">
        <div className="admin-section-header">
          <div className="admin-section-header-content">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
            <h2 className="admin-section-title">Quick Actions</h2>
          </div>
          <p className="admin-section-subtitle">Manage your store efficiently</p>
        </div>

        <div className="admin-actions-grid">
          <Link href="/admin/products" className="admin-action-card admin-action-products">
            <div className="admin-action-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </div>
            <div className="admin-action-content">
              <h3 className="admin-action-title">Manage Products</h3>
              <p className="admin-action-description">Add, edit, or remove products from your store</p>
            </div>
            <div className="admin-action-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </Link>

          <Link href="/admin/orders" className="admin-action-card admin-action-orders">
            <div className="admin-action-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
            </div>
            <div className="admin-action-content">
              <h3 className="admin-action-title">Manage Orders</h3>
              <p className="admin-action-description">View and process customer orders</p>
            </div>
            <div className="admin-action-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </Link>

          <Link href="/admin/categories" className="admin-action-card admin-action-categories">
            <div className="admin-action-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
            </div>
            <div className="admin-action-content">
              <h3 className="admin-action-title">Manage Categories</h3>
              <p className="admin-action-description">Organize products into categories</p>
            </div>
            <div className="admin-action-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </Link>

          <Link href="/admin/settings" className="admin-action-card admin-action-settings">
            <div className="admin-action-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M12 1v6m0 6v6m9-9h-6m-6 0H3m15.364 6.364l-4.243-4.243m-4.242 0L5.636 18.364m12.728 0l-4.243-4.243m-4.242 0L5.636 5.636"></path>
              </svg>
            </div>
            <div className="admin-action-content">
              <h3 className="admin-action-title">Shipping Settings</h3>
              <p className="admin-action-description">Configure shipping rates and options</p>
            </div>
            <div className="admin-action-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
