'use client'

import { useCallback, useEffect, useState, type CSSProperties } from 'react'

function sanitizeDownloadBase(name: string): string {
  const s = name.trim().replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '')
  return s.slice(0, 48) || 'try-on'
}

async function downloadImageFromUrl(imageUrl: string, baseName: string): Promise<void> {
  const res = await fetch(imageUrl)
  if (!res.ok) throw new Error(`Download failed (${res.status})`)
  const blob = await res.blob()
  const mime = blob.type || 'image/png'
  const ext = mime.includes('webp') ? 'webp' : mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : 'png'
  const stem = sanitizeDownloadBase(baseName.replace(/\.(png|jpe?g|webp)$/i, ''))
  const objectUrl = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = `${stem}.${ext}`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

const frame: CSSProperties = {
  borderRadius: 10,
  overflow: 'hidden',
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 200,
  maxHeight: 380,
}

const imgContain: CSSProperties = {
  width: '100%',
  height: '100%',
  maxHeight: 360,
  objectFit: 'contain',
  display: 'block',
}

const label: CSSProperties = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#64748b',
  marginBottom: 6,
  textAlign: 'left',
}

export default function TryOnResultPreview({
  beforeImageUrl,
  imageUrl,
  downloadBaseName = 'virtual-try-on',
  onTryAnother,
  onDone,
}: {
  /** User upload (left). When omitted, only the generated image is shown. */
  beforeImageUrl?: string | null
  imageUrl: string
  downloadBaseName?: string
  onTryAnother: () => void
  onDone: () => void
}) {
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const handleDownload = () => {
    setDownloadError(null)
    void downloadImageFromUrl(imageUrl, downloadBaseName).catch(() => {
      setDownloadError('Could not download. Try right-clicking the image and “Save image as…”.')
    })
  }

  const closeLightbox = useCallback(() => setLightboxOpen(false), [])

  useEffect(() => {
    if (!lightboxOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxOpen, closeLightbox])

  const showCompare = Boolean(beforeImageUrl?.trim())

  return (
    <div>
      {showCompare ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 4,
          }}
        >
          <div style={{ flex: '1 1 240px', minWidth: 0, maxWidth: '100%' }}>
            <div style={label}>Your photo</div>
            <div style={frame}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={beforeImageUrl!} alt="Your uploaded photo" style={imgContain} />
            </div>
          </div>
          <div style={{ flex: '1 1 240px', minWidth: 0, maxWidth: '100%' }}>
            <div style={label}>Try-on result</div>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              style={{
                ...frame,
                width: '100%',
                padding: 0,
                cursor: 'zoom-in',
                position: 'relative',
                border: '1px solid rgba(109, 24, 24, 0.2)',
              }}
              aria-label="View generated try-on larger"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Generated try-on" style={imgContain} />
              <span
                style={{
                  position: 'absolute',
                  bottom: 8,
                  right: 8,
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#fff',
                  background: 'rgba(15, 23, 42, 0.65)',
                  padding: '4px 8px',
                  borderRadius: 6,
                  pointerEvents: 'none',
                }}
              >
                Click to enlarge
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Try-on result"
            style={{ maxWidth: '100%', maxHeight: 420, borderRadius: 8, objectFit: 'contain' }}
          />
        </div>
      )}

      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged try-on result"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10050,
            background: 'rgba(15, 23, 42, 0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            cursor: 'zoom-out',
          }}
          onClick={closeLightbox}
        >
          <button
            type="button"
            aria-label="Close enlarged view"
            onClick={(e) => {
              e.stopPropagation()
              closeLightbox()
            }}
            style={{
              position: 'fixed',
              top: 16,
              right: 16,
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.15)',
              color: '#fff',
              fontSize: 26,
              lineHeight: 1,
              cursor: 'pointer',
              zIndex: 10051,
            }}
          >
            ×
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Enlarged try-on result"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '100%',
              maxHeight: '92vh',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: 8,
              boxShadow: '0 24px 80px rgba(0,0,0,0.45)',
              cursor: 'default',
            }}
          />
        </div>
      ) : null}

      {downloadError ? (
        <p style={{ marginTop: 8, fontSize: 12, color: '#b91c1c', textAlign: 'center' }}>{downloadError}</p>
      ) : null}

      <div style={{ marginTop: 16, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handleDownload}
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: '1px solid #0f172a',
            background: '#fff',
            color: '#0f172a',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Download image
        </button>
        <button
          type="button"
          onClick={onTryAnother}
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: '#fff',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Try another photo
        </button>
        <button
          type="button"
          onClick={onDone}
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
          Done
        </button>
      </div>
    </div>
  )
}
