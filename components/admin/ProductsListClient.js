/**
 * ============================================================================
 * ADMIN PRODUCTS LIST CLIENT COMPONENT
 * ============================================================================
 * 
 * This component displays a paginated list of all products for admin management.
 * 
 * WHAT IT DOES:
 * 1. Fetches products from the admin API with pagination
 * 2. Displays products in a table format
 * 3. Provides edit and delete actions for each product
 * 4. Shows pagination controls to navigate through all products
 * 
 * FEATURES:
 * - Pagination support (shows all products, not just first page)
 * - Edit and delete functionality
 * - Loading and error states
 * - Responsive table design
 * 
 * IMPORTANT: This is a Client Component because it uses React hooks and
 * handles user interactions (delete, pagination).
 */

'use client'

// Import React hooks for state management and side effects
import { useState, useEffect } from 'react'

// Import Next.js Link for client-side navigation
import Link from 'next/link'

// Import utility function for currency formatting
import { formatCurrency } from '../../lib/utils'

/**
 * ProductsListClient Component
 * 
 * Displays paginated list of products with edit/delete actions
 * 
 * @returns {JSX.Element} Products list with pagination
 */
export default function ProductsListClient() {
  /**
   * ========================================================================
   * STATE MANAGEMENT
   * ========================================================================
   */
  
  /**
   * Products State
   * 
   * Stores the array of products to display
   * Initially empty, populated after API call
   */
  const [products, setProducts] = useState([])
  
  /**
   * Loading State
   * 
   * Tracks whether data is being fetched
   * - true: Show loading spinner
   * - false: Show products or error
   */
  const [loading, setLoading] = useState(true)
  
  /**
   * Error State
   * 
   * Stores error message if API call fails
   * Empty string means no error
   */
  const [error, setError] = useState('')
  
  /**
   * Pagination State
   * 
   * Stores pagination information from API
   * - page: Current page number
   * - limit: Products per page
   * - total: Total number of products
   * - totalPages: Total number of pages
   */
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })

  /**
   * ========================================================================
   * SIDE EFFECTS
   * ========================================================================
   */
  
  /**
   * Fetch Products on Component Mount
   * 
   * useEffect runs after component renders
   * Empty dependency array [] means it only runs once on mount
   */
  useEffect(() => {
    fetchProducts(1) // Fetch first page on mount
  }, [])

  /**
   * Fetch Products Function
   * 
   * Fetches products from the admin API with pagination
   * 
   * @param {number} page - Page number to fetch (default: 1)
   */
  const fetchProducts = async (page = 1) => {
    try {
      /**
       * Set loading state to true while fetching
       * This shows the loading spinner to the user
       */
      setLoading(true)
      
      /**
       * Fetch products from admin API
       * 
       * Query parameters:
       * - page: Page number to fetch
       * - limit: Products per page (default 20 from API)
       * 
       * The API returns:
       * - products: Array of products for current page
       * - pagination: Object with page, limit, total, totalPages
       */
      const response = await fetch(`/api/admin/products?page=${page}&limit=50`)
      const data = await response.json()

      /**
       * If API call succeeds, update state with products and pagination
       * 
       * data.success: Indicates successful API response
       * data.products: Array of products for current page
       * data.pagination: Pagination metadata
       */
      if (response.ok && data.success) {
        setProducts(data.products || []) // Set products array
        setPagination(data.pagination || { // Set pagination info
          page: 1,
          limit: 50,
          total: 0,
          totalPages: 0,
        })
        setError('') // Clear any previous errors
      } else {
        /**
         * If API call fails, set error message
         * 
         * data.error.message: User-friendly error message from API
         */
        setError(data.error?.message || 'Failed to load products')
      }
    } catch (err) {
      /**
       * If network error or other exception occurs, set generic error
       * 
       * This catches errors like network failures, JSON parsing errors, etc.
       */
      setError('An error occurred. Please try again.')
      console.error('Error fetching products:', err)
    } finally {
      /**
       * Always set loading to false after API call completes
       * 
       * This ensures loading spinner is hidden whether request succeeds or fails
       */
      setLoading(false)
    }
  }

  /**
   * Handle Delete Product
   * 
   * Deletes a product from the database after user confirmation
   * 
   * @param {string} productId - Product UUID to delete
   * @param {string} productTitle - Product title (for confirmation message)
   */
  const handleDelete = async (productId, productTitle) => {
    /**
     * Confirm deletion with user
     * 
     * confirm() shows a browser confirmation dialog
     * Returns true if user clicks OK, false if Cancel
     * 
     * If user cancels, return early (don't delete)
     */
    if (!confirm(`Are you sure you want to delete "${productTitle}"? This action cannot be undone.`)) {
      return // User cancelled, don't delete
    }

    try {
      /**
       * Send DELETE request to admin products API
       * 
       * Method: DELETE
       * Endpoint: /api/admin/products/{productId}
       * 
       * This will permanently delete the product and all its variations/images
       */
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
      })

      // Parse JSON response
      const data = await response.json()

      /**
       * If deletion succeeds, refresh the products list
       * 
       * We call fetchProducts() with current page to refresh the list
       * This ensures the deleted product is removed from the view
       */
      if (response.ok && data.success) {
        fetchProducts(pagination.page) // Refresh current page
        alert('Product deleted successfully')
      } else {
        /**
         * If deletion fails, show error message
         * 
         * data.error.message: Error message from API
         */
        alert(data.error?.message || 'Failed to delete product')
      }
    } catch (err) {
      /**
       * If network error or exception occurs, show generic error
       * 
       * This catches errors like network failures, etc.
       */
      alert('An error occurred. Please try again.')
      console.error('Error deleting product:', err)
    }
  }

  if (loading) {
    return (
      <div className="admin-products-loading">
        <div className="admin-loading-spinner">
          <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v4m0 12v4m8-8h4M0 12h4m15.32-6.32l-2.83 2.83M6.51 17.49l-2.83 2.83M17.49 6.51l2.83-2.83M6.51 6.51l-2.83-2.83"></path>
          </svg>
        </div>
        <p className="admin-loading-text">Loading products...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-products-error">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span>{error}</span>
      </div>
    )
  }

  return (
    <div className="admin-products-container">
      {products.length === 0 ? (
        <div className="admin-products-empty">
          <svg className="admin-empty-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          <h3 className="admin-empty-title">No Products Found</h3>
          <p className="admin-empty-message">Get started by adding your first product to the store.</p>
          <Link href="/admin/products/new" className="admin-empty-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Add Your First Product</span>
          </Link>
        </div>
      ) : (
        <div className="admin-products-table-wrapper">
          {/* Table Header with Total Count */}
          {/* Shows total products from pagination (not just current page) */}
          <div className="admin-products-table-header">
            <div className="admin-table-info">
              {/* Display total products from pagination, not just current page count */}
              <span className="admin-table-count">{pagination.total || products.length}</span>
              <span className="admin-table-label">Total Products</span>
            </div>
          </div>
          
          {/* Products Table */}
          <div className="admin-products-table-container">
            <table className="admin-products-table">
              {/* Table Headers */}
              <thead>
                <tr>
                  <th className="admin-table-col-title">Title</th>
                  <th className="admin-table-col-category">Category</th>
                  <th className="admin-table-col-price">Price</th>
                  <th className="admin-table-col-created">Created</th>
                  <th className="admin-table-col-actions">Actions</th>
                </tr>
              </thead>
              {/* Table Body - Product Rows */}
              <tbody>
                {/**
                 * Map through products array and render each product as a table row
                 * 
                 * Each product row displays:
                 * - Title: Product name
                 * - Category: Product category (with badge styling)
                 * - Price: Formatted currency (PKR)
                 * - Created: Creation date (formatted)
                 * - Actions: Edit and Delete buttons
                 */}
                {products.map((product, index) => (
                  <tr key={product.id} className="admin-product-row">
                    {/* Product Title Cell */}
                    <td className="admin-table-cell-title">
                      <div className="admin-product-title-cell">
                        <span className="admin-product-title">{product.title}</span>
                      </div>
                    </td>
                    {/* Category Cell */}
                    <td className="admin-table-cell-category">
                      <span className="admin-product-category">{product.category?.name || 'N/A'}</span>
                    </td>
                    {/* Price Cell */}
                    <td className="admin-table-cell-price">
                      {/* Format price as currency (e.g., "PKR 5,000.00") */}
                      <span className="admin-product-price">{formatCurrency(product.price)}</span>
                    </td>
                    {/* Created Date Cell */}
                    <td className="admin-table-cell-created">
                      {/* Format date as "Dec 4, 2025" */}
                      <span className="admin-product-date">{new Date(product.createdAt).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}</span>
                    </td>
                    {/* Actions Cell */}
                    <td className="admin-table-cell-actions">
                      <div className="admin-product-actions">
                        {/* Edit Button - Links to product edit page */}
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="admin-action-btn admin-edit-btn"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                          <span>Edit</span>
                        </Link>
                        {/* Delete Button - Calls handleDelete function */}
                        <button
                          className="admin-action-btn admin-delete-btn"
                          onClick={() => handleDelete(product.id, product.title)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Controls */}
          {/* Only show pagination if there are multiple pages */}
          {pagination.totalPages > 1 && (
            <div className="admin-pagination-wrapper" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
              {/* Previous Button */}
              <button
                onClick={() => fetchProducts(pagination.page - 1)}
                disabled={pagination.page === 1}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  background: pagination.page === 1 ? 'var(--bg-secondary)' : 'white',
                  color: pagination.page === 1 ? 'var(--text-secondary)' : 'var(--text-primary)',
                  cursor: pagination.page === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                Previous
              </button>
              
              {/* Page Info */}
              <span style={{ color: 'var(--text-primary)' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              
              {/* Next Button */}
              <button
                onClick={() => fetchProducts(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  background: pagination.page === pagination.totalPages ? 'var(--bg-secondary)' : 'white',
                  color: pagination.page === pagination.totalPages ? 'var(--text-secondary)' : 'var(--text-primary)',
                  cursor: pagination.page === pagination.totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
