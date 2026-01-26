/**
 * ============================================================================
 * PRODUCT GRID COMPONENT
 * ============================================================================
 * 
 * This component displays a grid of product cards with pagination.
 * 
 * WHAT IT DOES:
 * 1. Renders a responsive grid of ProductCard components
 * 2. Handles pagination (only on homepage)
 * 3. Shows "No products found" message when empty
 * 4. Displays product count on products page
 * 
 * FEATURES:
 * - Responsive grid layout (Bootstrap columns)
 * - Smart pagination (shows first, last, current, and nearby pages)
 * - Staggered animations (products fade in sequentially)
 * - Pagination only on homepage (products page shows all products)
 * 
 * PROPS:
 * - products: Array of product objects to display
 * - pagination: Pagination object with page, totalPages, total (optional)
 * 
 * IMPORTANT: This is a Client Component because it uses React hooks
 * (useSearchParams, usePathname) and handles user interactions.
 */

// 'use client' directive tells Next.js this is a Client Component
// Client Components can use React hooks and browser APIs
'use client'

// Import ProductCard component to display individual products
import ProductCard from './ProductCard'

// Import Next.js Link for client-side navigation
import Link from 'next/link'

// Import Next.js hooks for accessing URL parameters and current path
// useSearchParams: Access query parameters (e.g., ?page=2)
// usePathname: Get current route path (e.g., '/products' or '/')
import { useSearchParams, usePathname } from 'next/navigation'

/**
 * ProductGrid Component
 * 
 * Displays products in a responsive grid with optional pagination
 * 
 * @param {Object} props - Component props
 * @param {Array} props.products - Array of product objects to display
 * @param {Object} props.pagination - Pagination info (page, totalPages, total)
 * @returns {JSX.Element} Product grid with pagination
 */
export default function ProductGrid({ products, pagination }) {
  /**
   * ========================================================================
   * REACT HOOKS
   * ========================================================================
   * 
   * These hooks provide access to URL information
   */
  
  /**
   * Get current URL search parameters
   * 
   * This allows us to read and modify query parameters like ?page=2&category=123
   * Example: If URL is /products?page=2, searchParams will contain { page: '2' }
   */
  const searchParams = useSearchParams()
  
  /**
   * Get current route pathname
   * 
   * This tells us which page we're on
   * Examples: '/', '/products', '/cart'
   */
  const pathname = usePathname()
  
  /**
   * Check if we're on the homepage
   * 
   * We use this to determine if pagination should be shown
   * Pagination is only shown on homepage, not on products page
   */
  const isHomePage = pathname === '/'
  
  /**
   * ========================================================================
   * EMPTY STATE HANDLING
   * ========================================================================
   * 
   * If no products are provided or array is empty, show empty state message
   */
  if (!products || products.length === 0) {
    return (
      <div className="text-center py-5">
        <p className="text-muted">No products found.</p>
      </div>
    )
  }

  /**
   * ========================================================================
   * PAGINATION LOGIC
   * ========================================================================
   * 
   * Smart pagination function that shows:
   * - First page (always)
   * - Last page (always)
   * - Current page
   * - Pages around current page
   * - Ellipsis (...) when pages are skipped
   * 
   * EXAMPLE OUTPUT:
   * - Total 10 pages, current page 5: [1, ..., 4, 5, 6, ..., 10]
   * - Total 5 pages, current page 2: [1, 2, 3, 4, 5]
   * - Total 20 pages, current page 1: [1, 2, ..., 20]
   */
  const getPageNumbers = () => {
    /**
     * If no pagination data or not on homepage, return empty array
     * Pagination is only shown on homepage
     */
    if (!pagination || !isHomePage) return []
    
    // Extract current page and total pages from pagination object
    const { page, totalPages } = pagination
    const pages = [] // Array to store page numbers to display
    const maxVisible = 7 // Maximum number of page buttons to show
    
    /**
     * CASE 1: Few Pages (Show All)
     * 
     * If total pages is less than or equal to maxVisible (7),
     * show all page numbers without ellipsis
     * 
     * Example: 5 pages → [1, 2, 3, 4, 5]
     */
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i) // Add each page number
      }
    } else {
      /**
       * CASE 2: Many Pages (Smart Display)
       * 
       * Show first page, last page, current page, and nearby pages
       * Use ellipsis (...) to indicate skipped pages
       */
      
      // Always show first page
      pages.push(1)
      
      /**
       * Add ellipsis if current page is far from start
       * 
       * If current page > 3, we need ellipsis between page 1 and current area
       * Example: Page 5 → [1, ..., 4, 5, 6, ...]
       */
      if (page > 3) {
        pages.push('...') // Ellipsis indicates skipped pages
      }
      
      /**
       * Show pages around current page
       * 
       * Calculate range:
       * - start: Max of 2 (don't duplicate page 1) and (current - 1)
       * - end: Min of (totalPages - 1) (don't duplicate last page) and (current + 1)
       * 
       * Example: Page 5 of 10 → start=4, end=6 → [4, 5, 6]
       */
      const start = Math.max(2, page - 1) // Start from page 2 or (current - 1)
      const end = Math.min(totalPages - 1, page + 1) // End at (total - 1) or (current + 1)
      
      // Add pages in the range
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) { // Avoid duplicates
          pages.push(i)
        }
      }
      
      /**
       * Add ellipsis if current page is far from end
       * 
       * If current page < (totalPages - 2), we need ellipsis before last page
       * Example: Page 5 of 10 → [1, ..., 4, 5, 6, ..., 10]
       */
      if (page < totalPages - 2) {
        pages.push('...')
      }
      
      /**
       * Always show last page
       * 
       * Check if it's not already included (to avoid duplicates)
       */
      if (!pages.includes(totalPages)) {
        pages.push(totalPages)
      }
    }
    
    return pages // Return array of page numbers and ellipsis
  }

  /**
   * Build Page URL Function
   * 
   * Creates a URL with the specified page number while preserving other query parameters
   * 
   * EXAMPLE:
   * - Current URL: /products?category=123&color=pink&page=2
   * - buildPageUrl(3) → /products?category=123&color=pink&page=3
   * 
   * @param {number} pageNum - Page number to navigate to
   * @returns {string} URL with updated page parameter
   */
  const buildPageUrl = (pageNum) => {
    /**
     * Create URLSearchParams from current search parameters
     * This preserves all existing query parameters (category, color, etc.)
     */
    const params = new URLSearchParams(searchParams.toString())
    
    /**
     * Set or update the 'page' parameter
     * If page already exists, it's updated; otherwise, it's added
     */
    params.set('page', pageNum.toString())
    
    /**
     * Return URL with query string
     * Example: "?page=3&category=123"
     */
    return `?${params.toString()}`
  }

  /**
   * Calculate page numbers to display
   * This calls the getPageNumbers function we defined above
   */
  const pageNumbers = getPageNumbers()
  
  /**
   * Determine if pagination should be shown
   * 
   * Pagination is shown only if:
   * 1. We're on the homepage (isHomePage === true)
   * 2. Pagination data exists
   * 3. There's more than 1 page (no need to show pagination for single page)
   */
  const showPagination = isHomePage && pagination && pagination.totalPages > 1

  /**
   * ========================================================================
   * JSX RENDER
   * ========================================================================
   */
  return (
    <div>
      {/* Product Grid Container */}
      {/* Bootstrap row with gap-4 (spacing between cards) and mb-4 (margin bottom) */}
      <div className="row g-4 mb-4">
        {/**
         * Map through products array and render ProductCard for each product
         * 
         * We use map() to transform the products array into JSX elements
         * Each product gets its own ProductCard component
         */}
        {products.map((product, index) => (
          /**
           * Product Card Wrapper
           * 
           * Bootstrap responsive columns:
           * - col-sm-6: 2 columns on small screens (≥576px)
           * - col-md-4: 3 columns on medium screens (≥768px)
           * - col-lg-3: 4 columns on large screens (≥992px)
           * 
           * Animation:
           * - fadeInScale: CSS animation name (fades in and scales up)
           * - 0.5s: Animation duration
           * - ease-out: Animation timing function
           * - ${index * 0.05}s: Staggered delay (each card animates slightly after previous)
           *   Example: Card 0 = 0s, Card 1 = 0.05s, Card 2 = 0.1s, etc.
           * - both: Animation fills both forwards and backwards
           * 
           * This creates a cascading animation effect where cards appear one after another
           */
          <div key={product.id} className="col-sm-6 col-md-4 col-lg-3" style={{ animation: `fadeInScale 0.5s ease-out ${index * 0.05}s both` }}>
            {/* Render ProductCard component with product data */}
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {/* Pagination Section - Only shown on homepage when there are multiple pages */}
      {showPagination && (
        // Pagination Navigation - Accessible navigation component
        <nav aria-label="Product pagination" className="modern-pagination-wrapper">
          <div className="modern-pagination">
            {/* Previous Page Button */}
            {/* Disabled on page 1, navigates to previous page otherwise */}
            <Link
              href={pagination.page > 1 ? buildPageUrl(pagination.page - 1) : '#'}
              className={`modern-pagination-btn modern-pagination-prev ${pagination.page === 1 ? 'disabled' : ''}`}
              aria-label="Previous page"
            >
              {/* Left arrow icon (SVG) */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              <span>Previous</span>
            </Link>

            {/* Page Number Buttons */}
            {/* Displays page numbers with ellipsis for skipped pages */}
            <div className="modern-pagination-pages">
              {/**
               * Map through pageNumbers array and render each page button
               * pageNumbers can contain numbers or '...' (ellipsis)
               */}
              {pageNumbers.map((pageNum, index) => {
                /**
                 * If pageNum is ellipsis, render ellipsis span
                 * Ellipsis indicates skipped pages (e.g., [1, ..., 5, 6, 7, ..., 20])
                 */
                if (pageNum === '...') {
                  return (
                    <span key={`ellipsis-${index}`} className="modern-pagination-ellipsis">
                      ...
                    </span>
                  )
                }
                
                /**
                 * Check if this page number is the current active page
                 * Used to highlight the current page in the pagination
                 */
                const isActive = pagination.page === pageNum
                
                /**
                 * Render page number as clickable link
                 * Active page gets 'active' class for styling
                 */
                return (
                  <Link
                    key={pageNum} // React key for list rendering
                    href={buildPageUrl(pageNum)} // URL for this page
                    className={`modern-pagination-page ${isActive ? 'active' : ''}`} // Add 'active' class if current page
                    aria-label={`Page ${pageNum}`} // Accessibility label
                    aria-current={isActive ? 'page' : undefined} // Indicate current page for screen readers
                  >
                    {pageNum} {/* Display page number */}
                  </Link>
                )
              })}
            </div>

            {/* Next Page Button */}
            {/* Disabled on last page, navigates to next page otherwise */}
            <Link
              href={pagination.page < pagination.totalPages ? buildPageUrl(pagination.page + 1) : '#'}
              className={`modern-pagination-btn modern-pagination-next ${pagination.page === pagination.totalPages ? 'disabled' : ''}`}
              aria-label="Next page"
            >
              <span>Next</span>
              {/* Right arrow icon (SVG) */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </Link>
          </div>
          
          {/* Pagination Info - Shows current page, total pages, and total products */}
          <div className="modern-pagination-info">
            Showing page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong>
            {' • '} {/* Bullet separator */}
            <strong>{pagination.total}</strong> total products
          </div>
        </nav>
      )}
      
      {/* Product Count Display - Shown on products page (not homepage) */}
      {/* This displays the number of products shown when pagination is not used */}
      {!isHomePage && products.length > 0 && (
        <div className="text-center mt-4" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Showing <strong>{products.length}</strong> products
        </div>
      )}
    </div>
  )
}
