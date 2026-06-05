'use client'

import { useCallback, useRef, useState, type ChangeEvent } from 'react'
import TryOnLoading from './TryOnLoading'
import TryOnModalLayout from './TryOnModalLayout'
import TryOnResultPreview from './TryOnResultPreview'
import { toAbsoluteProductImageUrl, type TryOnProductShape } from '@/lib/try-on/resolveProductImageUrl'

type Stage = 'upload' | 'processing' | 'result' | 'error'

type ProcessSuccess = { imageUrl: string; provider?: string }
type ErrorBody = { error?: string }

function siteOrigin(): string {
  if (typeof window === 'undefined') return ''
  return window.location.origin
}

function publicSiteBase(): string {
  const fromEnv = process.env.NEXT_PUBLIC_BASE_URL?.trim().replace(/\/$/, '')
  if (fromEnv) return fromEnv
  return siteOrigin()
}

export type TryOnUploadModalProps = {
  isOpen: boolean
  onClose: () => void
  product: TryOnProductShape
}

export default function TryOnUploadModal({ isOpen, onClose, product }: TryOnUploadModalProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [stage, setStage] = useState<Stage>('upload')
  const [userPreview, setUserPreview] = useState<string | null>(null)
  const [pickedFile, setPickedFile] = useState<File | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const reset = useCallback(() => {
    setStage('upload')
    setUserPreview(null)
    setPickedFile(null)
    setResultUrl(null)
    setError(null)
    if (fileRef.current) fileRef.current.value = ''
  }, [])

  const handleClose = () => {
    reset()
    onClose()
  }

  const onPickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please use JPG, PNG, or WebP.')
      setStage('error')
      return
    }
    setPickedFile(file)
    const reader = new FileReader()
    reader.onload = () => {
      setUserPreview(reader.result as string)
      setError(null)
      setStage('upload')
    }
    reader.onerror = () => {
      setError('Could not read the file.')
      setStage('error')
    }
    reader.readAsDataURL(file)
  }

  const runTryOn = async () => {
    if (!pickedFile) return
    setError(null)
    setStage('processing')
    try {
      const fd = new FormData()
      fd.set('file', pickedFile)

      const up = await fetch('/api/try-on/upload', {
        method: 'POST',
        body: fd,
      })
      const upJson = (await up.json()) as { imageUrl?: string; error?: string }
      if (!up.ok) {
        throw new Error(upJson.error || `Upload failed (${up.status})`)
      }
      if (!upJson.imageUrl) {
        throw new Error('Upload did not return imageUrl')
      }

      const base = publicSiteBase() || 'http://localhost:3000'
      const productImageUrl = toAbsoluteProductImageUrl(product, base)

      const res = await fetch('/api/try-on/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userImageUrl: upJson.imageUrl,
          productImageUrl,
        }),
      })
      const data = (await res.json()) as ProcessSuccess & ErrorBody
      if (!res.ok) {
        throw new Error(data.error || `Try-on failed (${res.status})`)
      }
      if (!data.imageUrl) {
        throw new Error('No image URL in response')
      }
      setResultUrl(data.imageUrl)
      setStage('result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Try-on failed')
      setStage('error')
    }
  }

  if (!isOpen) return null

  const title =
    stage === 'processing'
      ? 'Generating try-on…'
      : stage === 'result'
        ? 'Your try-on'
        : stage === 'error'
          ? 'Try-on error'
          : 'Virtual try-on'

  return (
    <TryOnModalLayout
      titleId="tryon-title"
      title={title}
      onClose={handleClose}
      wide={stage === 'result'}
      compactTitle={stage === 'processing'}
    >
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPickFile} />

      {stage === 'upload' && (
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#475569', marginBottom: 16 }}>
            Upload a clear photo of yourself to preview this outfit on you.
          </p>
          {userPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={userPreview}
              alt="Your upload"
              style={{ maxWidth: '100%', maxHeight: 240, borderRadius: 8, objectFit: 'contain' }}
            />
          ) : null}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              style={{
                padding: '10px 20px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {userPreview ? 'Change photo' : 'Choose photo'}
            </button>
            <button
              type="button"
              disabled={!pickedFile}
              onClick={() => void runTryOn()}
              style={{
                padding: '10px 20px',
                borderRadius: 8,
                border: 'none',
                background: pickedFile ? 'var(--primary-color, #6D1818)' : '#cbd5e1',
                color: '#fff',
                cursor: pickedFile ? 'pointer' : 'not-allowed',
                fontWeight: 600,
              }}
            >
              Apply outfit
            </button>
          </div>
        </div>
      )}

      {stage === 'processing' && (
        <TryOnLoading productTitle={product.title ?? product.name ?? 'Product'} />
      )}

      {stage === 'result' && resultUrl && (
        <TryOnResultPreview
          beforeImageUrl={userPreview}
          imageUrl={resultUrl}
          downloadBaseName={`try-on-${product.title ?? product.name ?? 'product'}`}
          onTryAnother={reset}
          onDone={handleClose}
        />
      )}

      {stage === 'error' && (
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#b91c1c', marginBottom: 16 }}>{error ?? 'Something went wrong'}</p>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              background: 'var(--primary-color, #6D1818)',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Try again
          </button>
        </div>
      )}
    </TryOnModalLayout>
  )
}
