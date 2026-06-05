'use client'

import Link from 'next/link'
import TryOnButton from '../try-on/TryOnButton'

export default function AgentProductCard({ product, sizeHint = null }) {
  const displayPrice = product.sale_price || product.price
  const originalPrice = product.sale_price ? product.price : null

  return (
    <div
      className="agent-product-card"
      style={{
        border: '1px solid var(--border-color, #e9ecef)',
        borderRadius: '16px',
        padding: '16px',
        marginBottom: '12px',
        backgroundColor: 'var(--bg-primary, #ffffff)',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
        animation: 'messageSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)'
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.borderColor = 'var(--primary-color, #6D1818)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.borderColor = 'var(--border-color, #e9ecef)'
      }}
    >
      <div style={{ display: 'flex', gap: '14px' }}>
          {/* Product Image */}
          <div
            style={{
              width: '90px',
              height: '90px',
              borderRadius: '12px',
              overflow: 'hidden',
              backgroundColor: 'var(--bg-secondary, #f8f9fa)',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              position: 'relative',
            }}
          >
            <Link href={`/products/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <img
              src={product.image_url}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              onError={(e) => {
                e.target.src = '/placeholder-product.jpg'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.08)'
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)'
              }}
            />
            </Link>
            <div style={{ position: 'absolute', top: '6px', right: '6px', zIndex: 5 }}>
              <TryOnButton product={product} variant="icon" />
            </div>
            
          </div>

          {/* Product Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4
              style={{
                margin: '0 0 6px 0',
                fontSize: '15px',
                fontWeight: '600',
                color: 'var(--text-primary, #2c3e50)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                lineHeight: '1.4'
              }}
            >
              {product.name}
            </h4>

            {/* Price */}
            <div style={{ marginBottom: '8px' }}>
              <span
                style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  color: 'var(--primary-color, #6D1818)',
                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                {displayPrice.toLocaleString('en-PK')} PKR
              </span>
              {originalPrice && (
                <span
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary, #7f8c8d)',
                    textDecoration: 'line-through',
                    marginLeft: '10px',
                    fontWeight: '500'
                  }}
                >
                  {originalPrice.toLocaleString('en-PK')} PKR
                </span>
              )}
            </div>

            {/* Size Hint */}
            {sizeHint && (
              <div
                style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  background: product.stock && product.stock[sizeHint.recommended] > 0 
                    ? 'linear-gradient(135deg, rgba(52, 152, 219, 0.1) 0%, rgba(52, 152, 219, 0.2) 100%)' 
                    : 'linear-gradient(135deg, rgba(243, 156, 18, 0.1) 0%, rgba(243, 156, 18, 0.2) 100%)',
                  color: product.stock && product.stock[sizeHint.recommended] > 0 
                    ? 'var(--info-color, #6D1818)' 
                    : 'var(--warning-color, #6D1818)',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: '600',
                  marginBottom: '6px',
                  border: `1px solid ${product.stock && product.stock[sizeHint.recommended] > 0 ? 'rgba(52, 152, 219, 0.2)' : 'rgba(243, 156, 18, 0.2)'}`,
                  animation: 'fadeInScale 0.4s ease-out'
                }}
              >
                Size: {sizeHint.recommended} ({Math.round(sizeHint.confidence * 100)}%)
                {product.stock && product.stock[sizeHint.recommended] === 0 && ' - Out of stock'}
              </div>
            )}

            {/* Colors and Sizes */}
            <div style={{ 
              fontSize: '12px', 
              color: 'var(--text-secondary, #7f8c8d)', 
              marginTop: '6px',
              lineHeight: '1.5'
            }}>
              <span style={{ fontWeight: '500' }}>Colors:</span> {product.colors ? product.colors.slice(0, 3).join(', ') : 'N/A'}
              {product.colors && product.colors.length > 3 && <span> +{product.colors.length - 3} more</span>}
              {' • '}
              <span style={{ fontWeight: '500' }}>Sizes:</span> {product.size_options ? product.size_options.join(', ') : 'N/A'}
            </div>
          </div>
        </div>
      <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
        <Link
          href={`/products/${product.id}`}
          style={{
            textDecoration: 'none',
            padding: '7px 12px',
            borderRadius: '8px',
            border: '1px solid #d8dee9',
            color: 'var(--text-primary, #2c3e50)',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          View Details
        </Link>
      </div>
    </div>
  )
}
