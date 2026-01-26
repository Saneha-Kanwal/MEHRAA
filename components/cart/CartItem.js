'use client'

import Image from 'next/image'
import Link from 'next/link'
import { formatCurrency } from '../../lib/utils'
import { getUniqueProductImage } from '../../lib/utils/product-images'

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const product = item.productVariation?.product
  const variation = item.productVariation
  const dbImage = product?.images?.[0]?.url

  const handleQuantityChange = (e) => {
    const quantity = parseInt(e.target.value) || 1
    const maxQuantity = variation?.stockQuantity || 1
    onUpdateQuantity(item.id, Math.min(quantity, maxQuantity))
  }

  const handleDecrease = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1)
    }
  }

  const handleIncrease = () => {
    const maxQuantity = variation?.stockQuantity || 1
    if (item.quantity < maxQuantity) {
      onUpdateQuantity(item.id, item.quantity + 1)
    }
  }

  // Use sale price if available, otherwise use regular price
  const price = product?.salePrice || product?.price || 0
  const subtotal = price * item.quantity

  // Only use external URLs, local paths will use unique placeholder
  // Pass product title and category to match the correct style
  const displayImage = dbImage && dbImage.startsWith('http') 
    ? dbImage 
    : getUniqueProductImage(product?.id, {
        productTitle: product?.title || '',
        categoryName: product?.category?.name || '',
        styleName: product?.category?.name || ''
      })

  return (
    <div className="cart-item-card">
      <div className="cart-item-content">
        {/* Product Image */}
        <div className="cart-item-image">
          <Link href={`/products/${product?.id}`}>
            <div className="cart-item-image-wrapper">
              <Image
                src={displayImage}
                alt={product?.title || 'Product'}
                fill
                className="object-fit-cover"
                sizes="(max-width: 576px) 100px, (max-width: 768px) 120px, 150px"
              />
            </div>
          </Link>
        </div>

        {/* Product Info */}
        <div className="cart-item-info">
          <Link href={`/products/${product?.id}`} className="cart-item-link">
            <h6 className="cart-item-title">
              {product?.title || 'Product'}
            </h6>
          </Link>
          <div className="cart-item-meta">
            <span className="cart-item-size">Size: {variation?.size}</span>
            <span className="cart-item-separator">•</span>
            <span className="cart-item-color">Color: {variation?.color}</span>
          </div>
          <div className="cart-item-price">
            {formatCurrency(price)}
          </div>
          {variation && variation.stockQuantity < item.quantity && (
            <div className="cart-item-warning">
              Only {variation.stockQuantity} available
            </div>
          )}
        </div>

        {/* Quantity Controls */}
        <div className="cart-item-quantity">
          <label className="cart-item-quantity-label">Quantity</label>
          <div className="quantity-controls">
            <button
              className="quantity-btn quantity-btn-decrease"
              type="button"
              onClick={handleDecrease}
              disabled={item.quantity <= 1}
              aria-label="Decrease quantity"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            <input
              type="number"
              className="quantity-input"
              value={item.quantity}
              onChange={handleQuantityChange}
              min="1"
              max={variation?.stockQuantity || 1}
              aria-label="Quantity"
            />
            <button
              className="quantity-btn quantity-btn-increase"
              type="button"
              onClick={handleIncrease}
              disabled={item.quantity >= (variation?.stockQuantity || 1)}
              aria-label="Increase quantity"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Subtotal & Remove */}
        <div className="cart-item-actions">
          <div className="cart-item-subtotal">
            {formatCurrency(subtotal)}
          </div>
          <button
            className="cart-item-remove-btn"
            onClick={() => onRemove(item.id)}
            aria-label="Remove item"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  )
}

