'use client'

export default function Loading({ size = 'md', text = 'Loading...' }) {
  const sizeClasses = {
    sm: 'spinner-border-sm',
    md: '',
    lg: 'spinner-border-lg',
  }

  return (
    <div className="text-center py-5">
      <div className={`spinner-border ${sizeClasses[size]}`} role="status">
        <span className="visually-hidden">{text}</span>
      </div>
      {text && (
        <p className="mt-2 text-muted">{text}</p>
      )}
    </div>
  )
}

