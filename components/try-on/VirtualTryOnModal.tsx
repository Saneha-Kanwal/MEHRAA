'use client'

import TryOnUploadModal from './TryOnUploadModal'
import type { TryOnProductShape } from '@/lib/try-on/resolveProductImageUrl'

export type TryOnProduct = TryOnProductShape

export default function VirtualTryOnModal({
  isOpen,
  onClose,
  product,
}: {
  isOpen: boolean
  onClose: () => void
  product: TryOnProduct
}) {
  return <TryOnUploadModal isOpen={isOpen} onClose={onClose} product={product} />
}
