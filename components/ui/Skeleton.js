'use client'

export default function Skeleton({ width, height, className = '', rounded = false }) {
  const style = {
    width: width || '100%',
    height: height || '1rem',
    borderRadius: rounded ? '50%' : '0.25rem',
  }

  return (
    <div
      className={`loading-skeleton ${className}`}
      style={style}
      aria-hidden="true"
    />
  )
}

