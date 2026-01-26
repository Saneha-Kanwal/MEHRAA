/**
 * ============================================================================
 * PRODUCT FILTERS COMPONENT
 * ============================================================================
 * 
 * This component provides filtering functionality for products.
 * Users can filter products by category and color.
 * 
 * WHAT IT DOES:
 * 1. Displays filter dropdowns for category and color
 * 2. Updates URL query parameters when filters change
 * 3. Syncs filter state with URL parameters
 * 4. Provides a "Clear Filters" button when filters are active
 * 
 * FEATURES:
 * - URL-based filtering (filters persist in URL)
 * - Automatic page reset when filters change
 * - Suspense boundary for client-side navigation
 * - Responsive design
 * 
 * IMPORTANT: This is a Client Component ('use client') because it uses
 * React hooks (useState, useEffect) and Next.js navigation hooks.
 */

// 'use client' directive tells Next.js this is a Client Component
// Client Components can use React hooks, event handlers, and browser APIs
'use client'

// Import Next.js navigation hooks
// useRouter: Provides programmatic navigation
// useSearchParams: Accesses URL query parameters
import { useRouter, useSearchParams } from 'next/navigation'

// Import React hooks
// useState: Manages component state
// useEffect: Handles side effects (syncing with URL params)
// Suspense: Provides loading fallback for async components
import { useState, useEffect, Suspense } from 'react'

/**
 * ProductFiltersContent Component
 * 
 * This is the main filter component that handles all filter logic.
 * It's wrapped in Suspense to handle async URL parameter access.
 * 
 * @param {Object} props - Component props
 * @param {Array} props.categories - Array of category objects with id and name
 * @param {Array} props.colors - Array of color strings
 * @param {string} props.selectedCategory - Currently selected category ID from URL
 * @param {string} props.selectedColor - Currently selected color from URL
 * @returns {JSX.Element} Filter UI with category and color dropdowns
 */
function ProductFiltersContent({ categories, colors, selectedCategory, selectedColor }) {
  // Next.js router for programmatic navigation
  const router = useRouter()
  // Access current URL search parameters (query string)
  const searchParams = useSearchParams()
  
  /**
   * State Management
   * 
   * categoryFilter: Currently selected category ID
   * colorFilter: Currently selected color
   * 
   * These are initialized from URL parameters (selectedCategory, selectedColor)
   * and updated when user changes filters
   */
  const [categoryFilter, setCategoryFilter] = useState(selectedCategory || '')
  const [colorFilter, setColorFilter] = useState(selectedColor || '')

  /**
   * useEffect Hook - Sync State with URL Parameters
   * 
   * This effect runs when selectedCategory or selectedColor change.
   * It ensures the filter state matches the URL parameters.
   * 
   * WHY THIS IS NEEDED:
   * - When user navigates back/forward, URL params change
   * - We need to update local state to match URL
   * - This keeps UI in sync with browser history
   */
  useEffect(() => {
    setCategoryFilter(selectedCategory || '')
    setColorFilter(selectedColor || '')
  }, [selectedCategory, selectedColor])

  /**
   * handleCategoryChange Function
   * 
   * Handles category dropdown change event.
   * 
   * WHAT IT DOES:
   * 1. Gets the selected value from dropdown
   * 2. Updates local state
   * 3. Updates URL parameters
   * 
   * @param {Event} e - Change event from select dropdown
   */
  const handleCategoryChange = (e) => {
    const value = e.target.value // Get selected category ID
    setCategoryFilter(value) // Update local state
    updateFilters('category', value) // Update URL
  }

  /**
   * handleColorChange Function
   * 
   * Handles color dropdown change event.
   * 
   * WHAT IT DOES:
   * 1. Gets the selected value from dropdown
   * 2. Updates local state
   * 3. Updates URL parameters
   * 
   * @param {Event} e - Change event from select dropdown
   */
  const handleColorChange = (e) => {
    const value = e.target.value // Get selected color
    setColorFilter(value) // Update local state
    updateFilters('color', value) // Update URL
  }

  /**
   * updateFilters Function
   * 
   * Updates URL query parameters with new filter values.
   * 
   * WHAT IT DOES:
   * 1. Creates a new URLSearchParams object from current params
   * 2. Sets or deletes the filter parameter
   * 3. Removes page parameter (reset to page 1)
   * 4. Updates URL without adding to browser history
   * 
   * WHY router.replace() instead of router.push():
   * - replace() doesn't add to browser history
   * - Prevents cluttering history with filter changes
   * - Better UX when user clicks back button
   * 
   * @param {string} key - Filter parameter name ('category' or 'color')
   * @param {string} value - Filter value (category ID or color name)
   */
  const updateFilters = (key, value) => {
    // Create URLSearchParams from current search params
    // This preserves other query parameters (like search term)
    const params = new URLSearchParams(searchParams.toString())
    
    // Set or delete the filter parameter
    if (value) {
      params.set(key, value) // Add/update filter
    } else {
      params.delete(key) // Remove filter if empty
    }
    
    // Reset to page 1 when filters change
    // This prevents showing empty pages when filters reduce product count
    params.delete('page')
    
    // Update URL without adding to history stack
    // scroll: false prevents page from scrolling to top
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  /**
   * clearFilters Function
   * 
   * Clears all active filters and resets to default view.
   * 
   * WHAT IT DOES:
   * 1. Resets local state to empty strings
   * 2. Navigates to /products without query parameters
   * 3. Shows all products without filters
   */
  const clearFilters = () => {
    setCategoryFilter('') // Clear category filter
    setColorFilter('') // Clear color filter
    router.replace('/products', { scroll: false }) // Navigate to products page without filters
  }

  return (
    <div className="product-filters-horizontal">
      <div className="product-filters-card">
        <div className="product-filters-header">
          <div className="product-filters-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            <span>Filters</span>
          </div>
        </div>
        <div className="product-filters-content">
          <div className="product-filter-item">
            <label htmlFor="categoryFilter" className="product-filter-label">
              Category
            </label>
            <select
              id="categoryFilter"
              className="product-filter-select"
              value={categoryFilter}
              onChange={handleCategoryChange}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="product-filter-item">
            <label htmlFor="colorFilter" className="product-filter-label">
              Color
            </label>
            <select
              id="colorFilter"
              className="product-filter-select"
              value={colorFilter}
              onChange={handleColorChange}
            >
              <option value="">All Colors</option>
              {colors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>

          {(categoryFilter || colorFilter) && (
            <button
              className="product-filter-clear-btn"
              onClick={clearFilters}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * ProductFilters Component (Default Export)
 * 
 * This is the wrapper component that provides Suspense boundary.
 * 
 * WHY SUSPENSE IS NEEDED:
 * - useSearchParams() is async and can cause loading states
 * - Suspense provides a fallback UI while params are loading
 * - Prevents errors during client-side navigation
 * 
 * @param {Object} props - Props passed to ProductFiltersContent
 * @returns {JSX.Element} Suspense-wrapped filter component
 */
export default function ProductFilters(props) {
  return (
    // Suspense boundary with loading fallback
    // Shows "Loading filters..." while search params are being accessed
    <Suspense fallback={<div className="card shadow-sm"><div className="card-body">Loading filters...</div></div>}>
      {/* Render the actual filter content component */}
      <ProductFiltersContent {...props} />
    </Suspense>
  )
}

