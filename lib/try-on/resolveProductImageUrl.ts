export type TryOnProductShape = {
  id?: string
  title?: string
  name?: string
  images?: Array<{ url?: string } | string | Record<string, unknown>>
  image_url?: string
  imageUrl?: string
}

function resolveImageField(value: unknown): string | null {
  if (!value) return null
  if (typeof value === 'string') return value
  if (typeof value === 'object' && value !== null && 'url' in value) {
    const u = (value as { url?: string }).url
    return typeof u === 'string' ? u : null
  }
  return null
}

/** First product image path or URL as stored on the product record. */
export function getProductImagePathOrUrl(product: TryOnProductShape): string {
  const first = product.images?.[0]
  const fromImages = resolveImageField(first)
  if (fromImages) return fromImages
  if (typeof product.image_url === 'string') return product.image_url
  if (typeof product.imageUrl === 'string') return product.imageUrl
  return '/placeholder-product.jpg'
}

/** Absolute HTTP(S) URL for APIs (e.g. LightX) that fetch the garment image. */
export function toAbsoluteProductImageUrl(product: TryOnProductShape, siteOrigin: string): string {
  const raw = getProductImagePathOrUrl(product).trim()
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  const origin = siteOrigin.replace(/\/$/, '')
  if (raw.startsWith('/')) return `${origin}${raw}`
  return `${origin}/${raw}`
}
