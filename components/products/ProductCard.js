/**
 * ============================================================================
 * PRODUCT CARD COMPONENT
 * ============================================================================
 * 
 * This component displays a single product card in the product grid.
 * 
 * WHAT IT DOES:
 * 1. Displays product image, title, category, and price
 * 2. Handles image loading errors with fallback images
 * 3. Links to the product details page when clicked
 * 4. Shows "Out of Stock" badge if product is unavailable
 * 5. Displays hover overlay with "View Details" button
 * 
 * PROPS:
 * - product: Product object containing id, title, price, category, images, etc.
 * 
 * FEATURES:
 * - Responsive image loading with Next.js Image component
 * - Unique image generation for each product
 * - Error handling with fallback images
 * - Smooth animations and hover effects
 * - Accessible markup (alt text, semantic HTML)
 * 
 * IMPORTANT: This is a Client Component ('use client') because it uses
 * React hooks (useState) and handles user interactions (image errors).
 */

// 'use client' directive tells Next.js this is a Client Component
// Client Components can use React hooks, event handlers, and browser APIs
// They are rendered on the client side (in the browser)
'use client'

// Import React hooks
// useState: Manages component state (data that can change)
import { useState } from 'react'

// Import Next.js components
// Link: Client-side navigation (faster than regular <a> tags)
import Link from 'next/link'

// Image: Optimized image component with lazy loading and automatic optimization
import Image from 'next/image'

// Import utility functions
// formatCurrency: Formats numbers as currency (e.g., 5000 → "PKR 5,000")
import { formatCurrency } from '../../lib/utils'

// getUniqueProductImage: Generates unique image URLs for products
// Ensures each product gets a unique image even if database has no image
import { getUniqueProductImage } from '../../lib/utils/product-images'

/**
 * ProductCard Component
 * 
 * This component renders a single product card that can be clicked to view details
 * 
 * @param {Object} props - Component props
 * @param {Object} props.product - Product data object
 * @param {string} props.product.id - Product unique identifier
 * @param {string} props.product.title - Product name/title
 * @param {number} props.product.price - Product price
 * @param {Object} props.product.category - Category object with name
 * @param {boolean} props.product.inStock - Whether product is in stock
 * @returns {JSX.Element} Product card JSX element
 */
export default function ProductCard({ product }) {
  /**
   * ========================================================================
   * STATE MANAGEMENT
   * ========================================================================
   * 
   * React useState hook manages component state (data that can change)
   * 
   * State is data that:
   * - Can change over time
   * - Causes the component to re-render when it changes
   * - Is local to this component
   */
  
  /**
   * imageError State
   * 
   * Tracks whether the product image failed to load
   * - false: Image hasn't failed (or hasn't been tried yet)
   * - true: Image failed to load, use fallback
   * 
   * We use this to prevent infinite error loops (only try fallback once)
   */
  const [imageError, setImageError] = useState(false)
  
  /**
   * imageSrc State
   * 
   * Stores the URL of the product image to display
   * 
   * We initialize it with a function that:
   * 1. Checks if product has an ID
   * 2. Generates a unique image URL based on product ID
   * 3. Passes product title and category for style matching
   * 
   * The function is called only once when the component first renders
   * (lazy initialization - more efficient than calling it every render)
   */
  const [imageSrc, setImageSrc] = useState(() => {
    // If product doesn't have an ID, use default image
    if (!product?.id) {
      return getUniqueProductImage('default')
    }
    
    /**
     * Generate unique image URL for this product
     * 
     * We pass:
     * - product.id: Ensures uniqueness
     * - productTitle: Used to match image style to product type
     * - categoryName: Used to match image style to category
     * - styleName: Additional style matching parameter
     * 
     * This ensures each product gets a unique, style-appropriate image
     */
    return getUniqueProductImage(product.id, {
      productTitle: product.title || '',           // Product title (e.g., "Shalwar Kameez")
      categoryName: product.category?.name || '',   // Category name (e.g., "Summer Collection")
      styleName: product.category?.name || ''        // Style name (same as category for now)
    })
  })
  
  /**
   * Display Price
   * 
   * The price to show on the card
   * We could show salePrice if available, but for simplicity we show regular price
   * (Sale price logic can be added here if needed)
   */
  const displayPrice = product.price

  /**
   * ========================================================================
   * EVENT HANDLERS
   * ========================================================================
   * 
   * Event handlers are functions that run when something happens
   * (like when an image fails to load)
   */

  /**
   * handleImageError Function
   * 
   * This function is called when the product image fails to load
   * 
   * WHAT IT DOES:
   * 1. Checks if we haven't already tried a fallback (prevents infinite loops)
   * 2. Marks that we've encountered an error
   * 3. Generates a fallback image URL from a curated list of clothing photos
   * 4. Updates the imageSrc state to use the fallback
   * 
   * WHY WE NEED THIS:
   * - External image services (like Unsplash) can sometimes fail
   * - Network issues can prevent images from loading
   * - Having a fallback ensures the card always shows an image
   */
  const handleImageError = () => {
    // Only try fallback once (prevents infinite error loops)
    if (!imageError) {
      // Mark that we've encountered an error
      setImageError(true)
      
      /**
       * Generate a fallback seed from product ID
       * 
       * We use the product ID to create a consistent seed
       * This ensures the same product always gets the same fallback image
       * 
       * Steps:
       * 1. Remove hyphens from UUID (e.g., "123-456" → "123456")
       * 2. Take first 10 characters
       * 3. Convert to number (for use as array index)
       */
      const fallbackSeed = product?.id ? product.id.replace(/-/g, '').substring(0, 10) : 'default'
      
      /**
       * Convert seed to number
       * 
       * We try to parse as hexadecimal first (UUIDs are hex)
       * If that fails, use character code of first character
       * If that fails, use default value 12345
       */
      const seedNum = parseInt(fallbackSeed, 16) || fallbackSeed.charCodeAt(0) || 12345
      
      /**
       * Curated list of clothing photo IDs from Unsplash
       * 
       * These are actual clothing/dress photos that we know work
       * We use modulo (%) to select one based on the seed
       * This ensures even distribution across the list
       */
      const clothingPhotoIds = [
        '1594633313593-bab3825d0caf', // Photo ID 1
        '1515886657613-9f3515b0c78f', // Photo ID 2
        '1539533018447-63fcce2678e3', // Photo ID 3
        '1483985988355-763728e1935b', // Photo ID 4
        '1490481651871-ab68de25d43d'  // Photo ID 5
      ]
      
      /**
       * Select a photo ID using modulo operation
       * 
       * Example: If seedNum = 7 and array length = 5
       * 7 % 5 = 2, so we select index 2 (third photo)
       * 
       * This ensures we always get a valid array index
       */
      const photoId = clothingPhotoIds[seedNum % clothingPhotoIds.length]
      
      /**
       * Generate fallback image URL
       * 
       * We use Unsplash direct image URLs with:
       * - w=800: Width 800px
       * - h=1000: Height 1000px
       * - fit=crop: Crop to fit dimensions
       * - q=90: Quality 90%
       * - sig: Unique signature to prevent caching issues
       */
      setImageSrc(`https://images.unsplash.com/photo-${photoId}?w=800&h=1000&fit=crop&q=90&sig=fallback-${seedNum}`)
    }
  }

  /**
   * ========================================================================
   * JSX RENDER
   * ========================================================================
   * 
   * This is what the component displays on the screen
   * JSX looks like HTML but it's actually JavaScript
   * React converts JSX into HTML elements
   */
  return (
    // Main Product Card Container - This is the outermost div that wraps the entire product card
    <div className="product-card h-100 fade-in-scale" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* Link to Product Details Page - Next.js Link component provides client-side navigation */}
      <Link href={`/products/${product.id}`} className="text-decoration-none" style={{ color: 'inherit', display: 'block', height: '100%' }}>
        {/* Product Image Container - This div contains the product image and overlay effects */}
        <div className="product-card-image position-relative" style={{ aspectRatio: '3/4', overflow: 'hidden', backgroundColor: 'var(--bg-light)' }}>
          {/* Product Image - Next.js Image component with automatic optimization, lazy loading, and responsive sizing */}
          <Image
            src={imageSrc}                    // Image URL from state
            alt={product.title || 'Product'}  // Accessibility text
            fill                              // Fill parent container
            className="object-fit-cover"      // Cover entire container
            sizes="(max-width: 576px) 100vw, (max-width: 768px) 50vw, (max-width: 992px) 33vw, 25vw"
            style={{ transition: 'transform 0.6s ease', objectFit: 'cover' }}
            unoptimized={true}                // Skip Next.js optimization
            priority={false}                 // Don't prioritize (lazy load)
            loading="lazy"                    // Lazy load image
            onError={handleImageError}        // Error handler function
          />
          
          {/* Out of Stock Overlay - Appears when product is out of stock, covers image with semi-transparent background */}
          {!product.inStock && (
            <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 5 }}>
              {/* Out of Stock Badge */}
              <span className="badge" style={{ background: 'var(--danger-color)', fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                Out of Stock
              </span>
            </div>
          )}
          
          {/* Hover Overlay - Shows "View Details" button on hover */}
          <div className="product-card-overlay">
            <div className="d-flex gap-2 justify-content-center align-items-center h-100">
              {/* View Details Badge */}
              <span className="badge" style={{ 
                background: 'var(--primary-color)', // Primary brand color
                color: 'white',                     // White text
                padding: '0.75rem 1.5rem',          // Padding for button
                fontSize: '0.875rem',                // Font size
                fontWeight: 600,                     // Semi-bold
                borderRadius: 'var(--radius-md)'     // Rounded corners
              }}>
                View Details
              </span>
            </div>
          </div>
        </div>
        
        {/* Product Information Section - Displays product details below the image */}
        <div className="card-body d-flex flex-column" style={{ padding: '1.5rem' }}>
          {/* Category Name - Conditionally rendered if category exists */}
          {product.category && (
            <p className="mb-2" style={{ 
              textTransform: 'uppercase',      // UPPERCASE TEXT
              letterSpacing: '1px',            // Space between letters
              fontSize: '0.75rem',             // Small font (12px)
              fontWeight: 600,                 // Semi-bold
              color: 'var(--text-secondary)'   // Lighter text color
            }}>
              {product.category.name}          {/* Display category name */}
            </p>
          )}
          
          {/* Product Title - Displays product name with line clamp to limit to 2 lines */}
          <h5 className="mb-3" style={{ 
            fontSize: '1.125rem',              // 18px font size
            fontWeight: 600,                   // Semi-bold
            color: 'var(--text-primary)',      // Primary text color
            minHeight: '3.5rem',              // Minimum height (prevents layout shift)
            lineHeight: 1.4,                   // Line spacing
            display: '-webkit-box',            // Required for line clamp
            WebkitLineClamp: 2,                // Limit to 2 lines
            WebkitBoxOrient: 'vertical',       // Vertical orientation
            overflow: 'hidden'                 // Hide overflow (for ellipsis)
          }}>
            {product.title}                    {/* Display product title */}
          </h5>
          
          {/* Price Section - Displays formatted price at bottom of card */}
          <div className="mt-auto pt-2">
            <div className="d-flex align-items-baseline gap-2 flex-wrap">
              {/* Price Display - Shows formatted currency (e.g., "PKR 5,000") */}
              <span className="h4 mb-0" style={{ color: 'var(--primary-color)', fontWeight: 700, fontSize: '1.5rem' }}>
                {formatCurrency(displayPrice)}  {/* Format and display price */}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  )
}

