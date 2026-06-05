const PRODUCT_TRY_ON_ASSET_MAP = {
  // Example:
  // 'product-id': '/try-on/dresses/product-id.png',
}

function resolveImageValue(value) {
  if (!value) return null
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    return value.url || value.src || value.image_url || value.imageUrl || null
  }
  return null
}

function pickFirstImage(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) {
    const resolved = resolveImageValue(product.images[0])
    if (resolved) return resolved
  }
  return (
    resolveImageValue(product?.image_url) ||
    resolveImageValue(product?.imageUrl) ||
    '/placeholder-product.jpg'
  )
}

export function getDressType(product) {
  const source = `${product?.title || ''} ${product?.category?.name || ''}`.toLowerCase()
  if (source.includes('skirt') || source.includes('trouser') || source.includes('pants')) {
    return 'lower'
  }
  if (source.includes('shirt') || source.includes('top') || source.includes('blouse')) {
    return 'upper'
  }
  return 'full'
}

export function getTryOnAssetForProduct(product) {
  const mapped = PRODUCT_TRY_ON_ASSET_MAP[product?.id]
  if (mapped) {
    return mapped
  }

  // Phase 1 fallback: use product image until transparent PNG assets are added.
  return pickFirstImage(product)
}

