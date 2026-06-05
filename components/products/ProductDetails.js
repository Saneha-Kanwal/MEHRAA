'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProductImageGallery from './ProductImageGallery'
import { formatCurrency } from '../../lib/utils'
import TryOnButton from '../try-on/TryOnButton'

export default function ProductDetails({ product }) {
  const router = useRouter()
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedVariation, setSelectedVariation] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [showSuccess, setShowSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  // Get unique sizes and colors from variations
  const availableSizes = [...new Set(product.variations.map(v => v.size))].sort()
  const availableColors = [...new Set(product.variations.map(v => v.color))].sort()

  // Filter variations based on selected size and color
  const getAvailableVariations = () => {
    return product.variations.filter(v => {
      if (selectedSize && v.size !== selectedSize) return false
      if (selectedColor && v.color !== selectedColor) return false
      return v.stockQuantity > 0
    })
  }

  // Auto-select first available variation on mount
  useEffect(() => {
    if (product.variations.length > 0 && !selectedVariation) {
      const firstAvailable = product.variations.find(v => v.stockQuantity > 0)
      if (firstAvailable) {
        setSelectedVariation(firstAvailable)
        setSelectedSize(firstAvailable.size)
        setSelectedColor(firstAvailable.color)
      }
    }
  }, [product.variations])

  // Update selected variation when size/color changes
  const handleSizeChange = (size) => {
    setSelectedSize(size)
    const available = getAvailableVariations()
    const variation = available.find(v => v.size === size && (!selectedColor || v.color === selectedColor))
    if (variation) {
      setSelectedVariation(variation)
      if (variation.color !== selectedColor) {
        setSelectedColor(variation.color)
      }
    } else {
      // Try to find any variation with this size
      const anyVariation = available.find(v => v.size === size)
      if (anyVariation) {
        setSelectedVariation(anyVariation)
        setSelectedColor(anyVariation.color)
      } else {
        setSelectedVariation(null)
      }
    }
    setQuantity(1)
  }

  const handleColorChange = (color) => {
    setSelectedColor(color)
    const available = getAvailableVariations()
    const variation = available.find(v => v.color === color && (!selectedSize || v.size === selectedSize))
    if (variation) {
      setSelectedVariation(variation)
      if (variation.size !== selectedSize) {
        setSelectedSize(variation.size)
      }
    } else {
      // Try to find any variation with this color
      const anyVariation = available.find(v => v.color === color)
      if (anyVariation) {
        setSelectedVariation(anyVariation)
        setSelectedSize(anyVariation.size)
      } else {
        setSelectedVariation(null)
      }
    }
    setQuantity(1)
  }

  const handleQuantityChange = (newQuantity) => {
    const maxQty = selectedVariation?.stockQuantity || 1
    const qty = Math.max(1, Math.min(newQuantity, maxQty))
    setQuantity(qty)
  }

  const handleAddToCart = async () => {
    if (!selectedVariation) {
      alert('Please select size and color')
      return
    }

    if (selectedVariation.stockQuantity < quantity) {
      alert(`Only ${selectedVariation.stockQuantity} items available in stock`)
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          productId: product.id,
          productVariationId: selectedVariation.id,
          quantity,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setShowSuccess(true)
        window.dispatchEvent(new Event('cartUpdated'))
        setTimeout(() => setShowSuccess(false), 3000)
      } else {
        if (response.status === 401) {
          alert('Please login to add items to cart')
          router.push('/login?redirect=' + encodeURIComponent(window.location.pathname))
        } else {
          alert(data.error?.message || 'Failed to add to cart')
        }
      }
    } catch (error) {
      alert('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Calculate Prices
   * 
   * Calculate unit price and total price based on quantity
   * - Unit price: The price per item (product.price)
   * - Total price: Unit price × quantity
   * - Sale price: If product has salePrice, use that instead of regular price
   */
  const unitPrice = product.salePrice || product.price
  const totalPrice = unitPrice * quantity

  return (
    <div className="product-detail-content">
      <div className="product-detail-grid">
        {/* Product Image Gallery */}
        <div className="product-detail-image-section">
          <ProductImageGallery 
            images={product.images || []} 
            title={product.title} 
            productId={product.id}
            categoryName={product.category?.name || ''}
            styleName={product.category?.name || ''}
          />
        </div>

        {/* Product Information */}
        <div className="product-detail-info-section">
          <div className="product-detail-header">
            {product.category && (
              <div className="product-category-badge">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 0 1 0 2.828l-7 7a2 2 0 0 1-2.828 0l-7-7A1.994 1.994 0 0 1 3 12V7a4 4 0 0 1 4-4z"></path>
                </svg>
                <span>{product.category.name}</span>
              </div>
            )}
            <h1 className="product-detail-title">{product.title}</h1>
            {product.description && (
              <p className="product-detail-description">{product.description}</p>
            )}
          </div>

          {/* Price Section - Shows unit price and total price */}
          <div className="product-detail-price-section">
            <div className="product-price-main">
              <span className="product-price-label">Price</span>
              <div className="product-price-display">
                {/* Show sale price if available, otherwise regular price */}
                {product.salePrice && product.salePrice < product.price ? (
                  <>
                    <span className="product-price-value">{formatCurrency(unitPrice)}</span>
                    <span className="product-price-original">{formatCurrency(product.price)}</span>
                  </>
                ) : (
                  <span className="product-price-value">{formatCurrency(unitPrice)}</span>
                )}
              </div>
            </div>
            {/* Total Price Display - Updates automatically when quantity changes */}
            {quantity > 1 && (
              <div className="product-price-total">
                <span className="product-price-total-label">Total ({quantity} items):</span>
                <span className="product-price-total-value">{formatCurrency(totalPrice)}</span>
              </div>
            )}
          </div>

          {/* Size Selection */}
          <div className="product-detail-option-group">
            <label className="product-option-label">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
              <span>Size</span>
            </label>
            <div className="product-option-buttons">
              {availableSizes.map((size) => {
                const available = product.variations.some(v => v.size === size && v.stockQuantity > 0)
                const isSelected = selectedSize === size
                return (
                  <button
                    key={size}
                    type="button"
                    className={`product-option-btn product-size-btn ${isSelected ? 'active' : ''} ${!available ? 'disabled' : ''}`}
                    onClick={() => available && handleSizeChange(size)}
                    disabled={!available}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Color Selection */}
          <div className="product-detail-option-group">
            <label className="product-option-label">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="13.5" cy="6.5" r=".5"></circle>
                <circle cx="17.5" cy="10.5" r=".5"></circle>
                <circle cx="8.5" cy="7.5" r=".5"></circle>
                <circle cx="11.5" cy="11.5" r=".5"></circle>
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path>
              </svg>
              <span>Color</span>
            </label>
            <div className="product-option-buttons">
              {availableColors.map((color) => {
                const available = product.variations.some(v => v.color === color && v.stockQuantity > 0)
                const isSelected = selectedColor === color
                return (
                  <button
                    key={color}
                    type="button"
                    className={`product-option-btn product-color-btn ${isSelected ? 'active' : ''} ${!available ? 'disabled' : ''}`}
                    onClick={() => available && handleColorChange(color)}
                    disabled={!available}
                  >
                    {color}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stock Information */}
          {selectedVariation && (
            <div className="product-stock-info">
              <div className="product-stock-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>
                  {selectedVariation.stockQuantity > 0 
                    ? `${selectedVariation.stockQuantity} available in stock`
                    : 'Out of Stock'}
                </span>
              </div>
            </div>
          )}

          {/* Quantity Selection */}
          <div className="product-detail-option-group">
            <label className="product-option-label">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Quantity</span>
            </label>
            <div className="product-quantity-controls">
              <button
                className="product-quantity-btn product-quantity-decrease"
                type="button"
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
              <input
                type="number"
                className="product-quantity-input"
                value={quantity}
                onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                min="1"
                max={selectedVariation?.stockQuantity || 1}
                aria-label="Quantity"
              />
              <button
                className="product-quantity-btn product-quantity-increase"
                type="button"
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={!selectedVariation || quantity >= selectedVariation.stockQuantity}
                aria-label="Increase quantity"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
            </div>
          </div>

          {/* Success Message */}
          {showSuccess && (
            <div className="product-success-message">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Item added to cart successfully!</span>
              <button
                type="button"
                className="product-success-close"
                onClick={() => setShowSuccess(false)}
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          )}

          {/* Add to Cart Button */}
          <div className="product-detail-actions">
            <div className="product-detail-cta-row">
              <TryOnButton product={product} variant="inline" />
              <button
              className="product-add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={!selectedVariation || selectedVariation.stockQuantity === 0 || loading}
            >
              {loading ? (
                <>
                  <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="30"></circle>
                  </svg>
                  <span>Adding...</span>
                </>
              ) : selectedVariation && selectedVariation.stockQuantity > 0 ? (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  <span>Add to Cart</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                  <span>Out of Stock</span>
                </>
              )}
            </button>
            </div>

            {showSuccess && (
              <div className="product-action-buttons">
                <button
                  className="product-secondary-btn product-view-cart-btn"
                  onClick={() => router.push('/cart')}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  <span>View Cart</span>
                </button>
                <button
                  className="product-secondary-btn product-continue-shopping-btn"
                  onClick={() => router.push('/products')}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                  <span>Continue Shopping</span>
                </button>
              </div>
            )}
          </div>

          {/* Out of Stock Warning */}
          {!product.inStock && (
            <div className="product-out-of-stock-warning">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>This product is currently out of stock.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
