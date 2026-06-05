'use client'

import type { ReactNode } from 'react'

export default function TryOnModalLayout({
  titleId,
  title,
  onClose,
  children,
  wide = false,
  compactTitle = false,
}: {
  titleId: string
  title: string
  onClose: () => void
  children: ReactNode
  /** Wider dialog for side-by-side try-on result */
  wide?: boolean
  /** Slightly smaller title (e.g. processing state) */
  compactTitle?: boolean
}) {
  return (
    <>
      <div
        role="presentation"
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.65)',
          zIndex: 1000,
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1001,
          width: wide ? 'min(900px, 96vw)' : 'min(520px, 94vw)',
          maxHeight: '90vh',
          overflow: 'auto',
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          padding: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2
            id={titleId}
            style={{
              margin: 0,
              fontSize: compactTitle ? '1.05rem' : '1.25rem',
              fontWeight: 700,
              color: '#1e293b',
              letterSpacing: compactTitle ? '0.02em' : '0',
            }}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: 22,
              cursor: 'pointer',
              lineHeight: 1,
              color: '#64748b',
            }}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </>
  )
}
