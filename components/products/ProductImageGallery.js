'use client'

import { useState } from 'react'
import Image from 'next/image'
import { getUniqueProductImages } from '../../lib/utils/product-images'

export default function ProductImageGallery({ images, title, productId, categoryName, styleName }) {
  const [selectedImage, setSelectedImage] = useState(0)

  // Get valid images from database (only external URLs for now since local files don't exist)
  const validImages = images && images.length > 0 
    ? images.filter(img => img && img.url && img.url.startsWith('http'))
    : []

  // Get unique placeholder images for this product with style matching
  const placeholderImages = getUniqueProductImages(productId, 3, {
    productTitle: title || '',
    categoryName: categoryName || '',
    styleName: styleName || categoryName || ''
  })

  // Use placeholder if no valid external images
  const displayImages = validImages.length > 0 
    ? validImages 
    : placeholderImages.map((url, index) => ({ id: `placeholder-${index}`, url, displayOrder: index }))
  
  const sortedImages = [...displayImages].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  const mainImage = sortedImages[selectedImage] || sortedImages[0]
  
  // Get image URL - prioritize external database images, otherwise use unique placeholder
  const getImageUrl = (image) => {
    if (!image || !image.url) return placeholderImages[0]
    // Only use external URLs, local paths will use unique placeholder
    if (image.url.startsWith('http')) {
      return image.url
    }
    // Use unique placeholder for local paths that don't exist yet
    return placeholderImages[0]
  }

  const mainImageUrl = getImageUrl(mainImage)

  return (
    <div className="product-image-gallery">
      <div className="product-image-main">
        <div className="product-image-wrapper">
          <Image
            src={mainImageUrl}
            alt={title || 'Product image'}
            fill
            className="product-main-image"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
            priority
            quality={95}
            loading="eager"
          />
        </div>
      </div>
      
      {sortedImages.length > 1 && (
        <div className="product-image-thumbnails">
          {sortedImages.map((image, index) => {
            const thumbnailUrl = getImageUrl(image)
            return (
              <button
                key={image.id || index}
                className={`product-thumbnail ${selectedImage === index ? 'active' : ''}`}
                onClick={() => setSelectedImage(index)}
                aria-label={`View image ${index + 1}`}
              >
                <div className="product-thumbnail-wrapper">
                  <Image
                    src={thumbnailUrl}
                    alt={`${title || 'Product'} - Image ${index + 1}`}
                    fill
                    className="product-thumbnail-image"
                    sizes="100px"
                  />
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

