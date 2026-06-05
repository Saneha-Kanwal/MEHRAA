'use client'

/**
 * Compact processing UI — small type, maroon/gold accents aligned with MEHRAA theme.
 */
export default function TryOnLoading({ productTitle }) {
  const primary = 'var(--primary-color, #6D1818)'
  const primaryDark = 'var(--primary-dark, #561212)'

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '28px 16px 32px',
        textAlign: 'center',
      }}
    >
      {/* Theme loader: dual ring + center mark */}
      <div
        style={{
          width: 68,
          height: 68,
          marginBottom: 22,
          position: 'relative',
        }}
        aria-hidden
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '3px solid rgba(109, 24, 24, 0.12)',
            borderTopColor: primary,
            borderRightColor: primaryDark,
            animation: 'tryonSpin 1.1s linear infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 10,
            borderRadius: '50%',
            border: '2px solid transparent',
            borderBottomColor: 'rgba(201, 162, 106, 0.55)',
            borderLeftColor: 'rgba(201, 162, 106, 0.35)',
            animation: 'tryonSpinReverse 1.6s linear infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 3v2M12 19v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M3 12h2M19 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
              stroke={primary}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.35"
            />
            <path
              d="M12 8c-2 0-3.5 1.2-3.5 3 0 1.8 1.5 2.5 3.5 4 2-1.5 3.5-2.2 3.5-4C15.5 9.2 14 8 12 8z"
              fill={primary}
              opacity="0.9"
            />
          </svg>
        </div>
      </div>

      <p
        style={{
          margin: '0 0 6px 0',
          fontSize: '13px',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: primary,
        }}
      >
        Applying outfit
      </p>

      <p
        style={{
          margin: '0 0 18px 0',
          fontSize: '12px',
          lineHeight: 1.55,
          color: '#64748b',
          maxWidth: 320,
        }}
      >
        Aligning{' '}
        <span style={{ color: '#334155', fontWeight: 600 }}>{productTitle}</span> to your photo
      </p>

      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: '10px 12px',
          width: '100%',
          maxWidth: 300,
          borderRadius: 10,
          background: 'linear-gradient(180deg, #faf8f8 0%, #f4f0f0 100%)',
          border: '1px solid rgba(109, 24, 24, 0.08)',
          textAlign: 'left',
        }}
      >
        {[
          { n: 1, t: 'Detecting body landmarks' },
          { n: 2, t: 'Positioning the dress overlay' },
          { n: 3, t: 'Rendering final image' },
        ].map((row, i) => (
          <li
            key={row.n}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '11px',
              lineHeight: 1.45,
              color: '#64748b',
              padding: '6px 0',
              borderTop: i > 0 ? '1px solid rgba(109, 24, 24, 0.06)' : 'none',
            }}
          >
            <span
              style={{
                flexShrink: 0,
                width: 18,
                height: 18,
                borderRadius: '50%',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(109, 24, 24, 0.08)',
                color: primary,
                animation: `tryonStepPulse 2.4s ease-in-out infinite`,
                animationDelay: `${i * 0.35}s`,
              }}
            >
              {row.n}
            </span>
            <span>{row.t}</span>
          </li>
        ))}
      </ul>

      <p
        style={{
          marginTop: 18,
          fontSize: '10px',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: '#94a3b8',
        }}
      >
        This usually takes a few seconds
      </p>

      <style jsx>{`
        @keyframes tryonSpin {
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes tryonSpinReverse {
          to {
            transform: rotate(-360deg);
          }
        }
        @keyframes tryonStepPulse {
          0%,
          100% {
            opacity: 0.55;
            transform: scale(1);
          }
          40% {
            opacity: 1;
            transform: scale(1.06);
            box-shadow: 0 0 0 3px rgba(109, 24, 24, 0.12);
          }
        }
      `}</style>
    </div>
  )
}
