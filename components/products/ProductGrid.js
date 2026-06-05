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
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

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
  void pagination
  const pathname = usePathname()

  useEffect(() => {
    if (pathname !== '/products') return
    try {
      if (sessionStorage.getItem('mehraa:focusTryOn') !== '1') return
      sessionStorage.removeItem('mehraa:focusTryOn')
    } catch {
      return
    }
    const t = window.setTimeout(() => {
      document.querySelector('.try-on-button.icon')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 400)
    return () => clearTimeout(t)
  }, [pathname, products])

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

  return (
    <div>
      {/* Product Grid Container */}
      {/* Bootstrap row with gap-4 (spacing between cards) and mb-4 (margin bottom) */}
      <div className="row g-2 mb-3">
        {/**
         * Map through products array and render ProductCard for each product
         * 
         * We use map() to transform the products array into JSX elements
         * Each product gets its own ProductCard component
         */}
        {products.map((product) => (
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
          <div key={product.id} className="col-6 col-md-4 product-grid-col">
            {/* Render ProductCard component with product data */}
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  )
}
