'use client'

import { useState } from 'react'

/**
 * ============================================================================
 * BEFORE/AFTER COMPARISON COMPONENT - ENHANCED VERSION
 * ============================================================================
 * 
 * Much improved result display with:
 * - Larger image preview (fullscreen style)
 * - Better slider interaction
 * - Improved button layout
 * - Mobile optimized
 */

export default function BeforeAfterComparison({
  beforeImage,
  afterImage,
  product,
  onAddToCart,
  onSaveGallery,
  onClose,
  isLoading = false,
}) {
  const [sliderPosition, setSliderPosition] = useState(50)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  /**
   * Handle mouse/touch movement on slider
   */
  const handleSliderMove = (e) => {
    if (!isDragging && e.type !== 'click' && e.type !== 'touchmove') return

    const container = e.currentTarget
    const rect = container.getBoundingClientRect()
    let clientX

    if (e.touches) {
      clientX = e.touches[0].clientX
    } else {
      clientX = e.clientX
    }

    const position = ((clientX - rect.left) / rect.width) * 100
    setSliderPosition(Math.max(0, Math.min(100, position)))
  }

  /**
   * Download the result image
   */
  const handleDownload = async () => {
    try {
      setIsDownloading(true)
      const link = document.createElement('a')
      link.href = afterImage
      link.download = `try-on-${product.id}-${Date.now()}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      alert('✅ Image downloaded!')
    } catch (error) {
      console.error('Download failed:', error)
      alert('Failed to download image')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Result Title */}
      <div style={{ textAlign: 'center' }}>
        <h3
          style={{
            margin: '0 0 8px 0',
            fontSize: '24px',
            fontWeight: '700',
            color: '#2c3e50',
          }}
        >
          ✨ Virtual Try-On Complete!
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: '14px',
            color: '#666',
          }}
        >
          Drag the slider left and right to compare before and after
        </p>
      </div>

      {/* Comparison Slider - MUCH LARGER */}
      <div
        style={{
          position: 'relative',
          borderRadius: '16px',
          overflow: 'hidden',
          backgroundColor: '#f0f0f0',
          flex: 1,
          minHeight: '500px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
          userSelect: 'none',
          touchAction: 'none',
        }}
        onMouseMove={handleSliderMove}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onTouchStart={() => setIsDragging(true)}
        onTouchMove={handleSliderMove}
        onTouchEnd={() => setIsDragging(false)}
        onClick={handleSliderMove}
      >
        {/* Before Image (Background) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url('${beforeImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        {/* After Image (Clipped by slider) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: `${sliderPosition}%`,
            overflow: 'hidden',
            backgroundImage: `url('${afterImage}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        {/* Slider Handle */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: `${sliderPosition}%`,
            height: '100%',
            width: '4px',
            backgroundColor: '#6D1818',
            transform: 'translateX(-50%)',
            cursor: isDragging ? 'grabbing' : 'grab',
            zIndex: 10,
            boxShadow: '0 0 20px rgba(109, 24, 24, 0.4)',
          }}
        >
          {/* Handle Circle with Arrows */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'white',
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
              fontSize: '24px',
              pointerEvents: 'none',
              fontWeight: 'bold',
            }}
          >
            ↔️
          </div>
        </div>

        {/* Before Label */}
        <div
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            color: 'white',
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '700',
            letterSpacing: '1px',
            userSelect: 'none',
          }}
        >
          👤 BEFORE
        </div>

        {/* After Label */}
        <div
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            backgroundColor: 'rgba(109, 24, 24, 0.86)',
            color: 'white',
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '700',
            letterSpacing: '1px',
            userSelect: 'none',
          }}
        >
          👗 AFTER
        </div>
      </div>

      {/* Action Buttons Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}
      >
        {/* Add to Cart Button */}
        <button
          onClick={onAddToCart}
          disabled={isLoading}
          style={{
            padding: '16px',
            backgroundColor: 'var(--primary-color, #6D1818)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s',
            opacity: isLoading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = 'var(--primary-dark, #561212)'
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(109, 24, 24, 0.28)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = 'var(--primary-color, #6D1818)'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }
          }}
        >
          🛒 Add to Cart
        </button>

        {/* Save to Gallery Button */}
        <button
          onClick={onSaveGallery}
          disabled={isLoading}
          style={{
            padding: '16px',
            backgroundColor: '#f0f0f0',
            color: 'var(--text-primary, #2c3e50)',
            border: '2px solid var(--border-color, #e9ecef)',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s',
            opacity: isLoading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = '#e8e8e8'
              e.currentTarget.style.borderColor = 'var(--primary-color, #6D1818)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = '#f0f0f0'
              e.currentTarget.style.borderColor = 'var(--border-color, #e9ecef)'
              e.currentTarget.style.transform = 'translateY(0)'
            }
          }}
        >
          💾 Save to Gallery
        </button>
      </div>

      {/* Secondary Actions */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}
      >
        {/* Download Button */}
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          style={{
            padding: '14px',
            backgroundColor: 'transparent',
            color: 'var(--primary-color, #6D1818)',
            border: '2px solid var(--primary-color, #6D1818)',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: isDownloading ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => {
            if (!isDownloading) {
              e.currentTarget.style.backgroundColor = 'rgba(109, 24, 24, 0.1)'
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
          }}
        >
          {isDownloading ? '⏳ Downloading...' : '⬇️ Download'}
        </button>

        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            padding: '14px',
            backgroundColor: 'transparent',
            color: '#666',
            border: '2px solid #ddd',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f5f5f5'
            e.currentTarget.style.borderColor = '#999'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.borderColor = '#ddd'
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* Product Info Card */}
      <div
        style={{
          padding: '16px',
          backgroundColor: '#f9f9f9',
          borderRadius: '12px',
          borderLeft: '4px solid var(--primary-color, #6D1818)',
        }}
      >
        <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#999', fontWeight: '600' }}>
          PRODUCT
        </p>
        <p
          style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: '700',
            color: '#2c3e50',
          }}
        >
          {product.title || product.name}
        </p>
        <p style={{ margin: '8px 0 0 0', fontSize: '15px', color: '#6D1818', fontWeight: '600' }}>
          {product.price?.toLocaleString('en-PK')} PKR
        </p>
      </div>
    </div>
  )
}
