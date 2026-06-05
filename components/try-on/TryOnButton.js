'use client'

import { useState } from 'react'
import VirtualTryOnModal from './VirtualTryOnModal'

export default function TryOnButton({
  product,
  className = '',
  variant = 'inline',
}) {
  const [showTryOn, setShowTryOn] = useState(false)

  const isIcon = variant === 'icon'
  const isGhost = variant === 'ghost'

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setShowTryOn(true)
        }}
        className={`try-on-button ${isIcon ? 'icon' : 'inline'} ${className}`}
        title="Try this dress on your photo"
        aria-label="Open virtual try-on"
        style={{
          ...(isIcon
            ? {
                position: 'absolute',
                right: '10px',
                bottom: '10px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                fontSize: '15px',
                border: 'none',
                backgroundColor: 'rgba(109, 24, 24, 0.18)',
                backdropFilter: 'blur(3px)',
                color: '#ffffff',
              }
            : {
                width: '100%',
                padding: '12px 16px',
                borderRadius: '10px',
                fontSize: '15px',
                border: isGhost ? '1px solid #dadde3' : '1px solid var(--primary-color, #6D1818)',
                backgroundColor: isGhost ? '#fff' : 'var(--primary-color, #6D1818)',
                color: isGhost ? '#1f2937' : 'white',
              }),
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'all 0.25s ease',
          boxShadow: '0 6px 20px rgba(109, 24, 24, 0.25)',
          zIndex: 10,
          fontWeight: 600,
        }}
        onMouseEnter={(e) => {
          if (isIcon) {
            e.currentTarget.style.transform = 'scale(1.06)'
            e.currentTarget.style.backgroundColor = 'rgba(109, 24, 24, 0.4)'
            e.currentTarget.style.color = '#ffffff'
          } else {
            e.currentTarget.style.transform = 'translateY(-1px)'
            e.currentTarget.style.backgroundColor = isGhost ? '#f7f8fb' : 'var(--primary-dark, #561212)'
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'none'
          if (isIcon) {
            e.currentTarget.style.backgroundColor = 'rgba(109, 24, 24, 0.18)'
            e.currentTarget.style.color = '#ffffff'
          } else {
            e.currentTarget.style.backgroundColor = isGhost ? '#fff' : 'var(--primary-color, #6D1818)'
          }
        }}
      >
        <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <svg width={isIcon ? 18 : 16} height={isIcon ? 18 : 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7h3l1.5-2h7L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
            <circle cx="12" cy="13" r="4" />
            <path d="m19 3 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" />
          </svg>
        </span>
        {!isIcon && <span>Virtual Try-On</span>}
      </button>

      <VirtualTryOnModal
        isOpen={showTryOn}
        onClose={() => setShowTryOn(false)}
        product={product}
      />

      <style jsx>{`
        .try-on-button.icon {
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%,
          100% {
            box-shadow: 0 6px 20px rgba(109, 24, 24, 0.25);
          }
          50% {
            box-shadow: 0 6px 30px rgba(109, 24, 24, 0.45);
          }
        }
      `}</style>
    </>
  )
}
