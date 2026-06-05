'use client'

import { useState, useMemo, useCallback } from 'react'
import Image from 'next/image'
import { getUniqueProductImages } from '../../lib/utils/product-images'

const HARD_FALLBACK = '/placeholder-product.jpg'

export default function ProductImageGallery({ images, title, productId, categoryName, styleName }) {
  const [selectedImage, setSelectedImage] = useState(0)
  /* Tracks which gallery URLs have already failed to load so we can
     transparently swap them for the local placeholder without leaving a
     blank box on the product detail page. Keyed by the original URL. */
  const [failedUrls, setFailedUrls] = useState(() => new Set())

  const isUsableImageUrl = (url) =>
    typeof url === 'string' &&
    (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/'))

  const placeholderImages = useMemo(
    () =>
      getUniqueProductImages(productId, 3, {
        productTitle: title || '',
        categoryName: categoryName || '',
        styleName: styleName || categoryName || '',
      }),
    [productId, title, categoryName, styleName]
  )

  const validImages =
    images && images.length > 0
      ? images.filter((img) => img && img.url && isUsableImageUrl(img.url))
      : []

  const displayImages =
    validImages.length > 0
      ? validImages
      : placeholderImages.map((url, index) => ({
          id: `placeholder-${index}`,
          url,
          displayOrder: index,
        }))

  const sortedImages = [...displayImages].sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
  )
  const mainImage = sortedImages[selectedImage] || sortedImages[0]

  const resolveSrc = useCallback(
    (image) => {
      if (!image || !image.url || !isUsableImageUrl(image.url)) return HARD_FALLBACK
      if (failedUrls.has(image.url)) return HARD_FALLBACK
      return image.url
    },
    [failedUrls]
  )

  const handleError = useCallback((url) => {
    if (!url) return
    setFailedUrls((prev) => {
      if (prev.has(url)) return prev
      const next = new Set(prev)
      next.add(url)
      return next
    })
  }, [])

  const mainImageUrl = resolveSrc(mainImage)

  return (
    <div className="product-image-gallery">
      <div className="product-image-main">
        <div className="product-image-wrapper">
          {/* No `fill` here — we want the wrapper to shrink-wrap each image's
              natural aspect ratio, so the cream backdrop is never wider than
              the photo itself. Width/height props supply the intrinsic ratio
              that Next.js needs; final size is driven by CSS (height:100%,
              width:auto), so any portrait/landscape ratio is respected. */}
          <Image
            src={mainImageUrl}
            alt={title || 'Product image'}
            width={1080}
            height={1920}
            className="product-main-image"
            sizes="(max-width: 575px) 90vw, (max-width: 991px) 70vw, 420px"
            priority
            quality={95}
            loading="eager"
            onError={() => handleError(mainImage?.url)}
          />
        </div>
      </div>

      {sortedImages.length > 1 && (
        <div className="product-image-thumbnails">
          {sortedImages.map((image, index) => {
            const thumbnailUrl = resolveSrc(image)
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
                    onError={() => handleError(image?.url)}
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

