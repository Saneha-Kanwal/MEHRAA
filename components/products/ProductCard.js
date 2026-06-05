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
// useState / useEffect: image sync when admin updates product photos
import { useState, useEffect } from 'react'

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

// Import Virtual Try-On component
import TryOnButton from '../try-on/TryOnButton'
import FavoriteButton from './FavoriteButton'

function getPrimaryProductImageUrl(product) {
  const raw = product?.images?.[0]?.url
  if (typeof raw !== 'string' || !raw.trim()) return null
  const u = raw.trim()
  if (u.startsWith('http://') || u.startsWith('https://') || u.startsWith('/')) return u
  return `/uploads/products/${u.replace(/^\//, '')}`
}

function resolveCardImageSrc(product) {
  const primary = getPrimaryProductImageUrl(product)
  if (primary) return primary
  if (!product?.id) return getUniqueProductImage('default')
  return getUniqueProductImage(product.id, {
    productTitle: product.title || '',
    categoryName: product.category?.name || '',
    styleName: product.category?.name || '',
  })
}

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
  const [imageSrc, setImageSrc] = useState(() => resolveCardImageSrc(product))

  useEffect(() => {
    setImageError(false)
    setImageSrc(resolveCardImageSrc(product))
  }, [product?.id, product?.images?.[0]?.url])
  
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
    <article className="product-card h-100">
      <div className="product-card-image position-relative">
        <Image
          src={imageSrc}
          alt={product.title || 'Product'}
          fill
          className="object-fit-cover"
          sizes="(max-width: 576px) 100vw, (max-width: 768px) 50vw, (max-width: 992px) 33vw, 25vw"
          style={{ objectFit: 'cover' }}
          unoptimized
          loading="lazy"
          onError={handleImageError}
        />
        <FavoriteButton productId={product.id} productTitle={product.title || 'product'} />
        <TryOnButton product={product} variant="icon" />
        {!product.inStock && <span className="product-stock-pill">Out of Stock</span>}
      </div>

      <div className="product-card-body">
        {product.category && <p className="product-card-category">{product.category.name}</p>}
        <h3 className="product-card-title">{product.title}</h3>
        <div className="product-card-meta-row">
          <p className="product-card-price">{formatCurrency(displayPrice)}</p>
          <Link href={`/products/${product.id}`} className="product-card-detail-icon" aria-label={`View details for ${product.title}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 17L17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  )
}

