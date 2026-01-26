'use client'

export default function AgentSizeBadge({ recommendation, isBoundary = false }) {
  if (!recommendation) return null

  const confidenceColor = recommendation.confidence >= 0.8 
    ? 'var(--success-color, #27ae60)' 
    : recommendation.confidence >= 0.6 
    ? 'var(--info-color, #3498db)' 
    : 'var(--warning-color, #f39c12)'

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: confidenceColor,
        color: 'white',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        marginTop: '8px'
      }}
    >
      <span>Size: {recommendation.recommended_size}</span>
      {recommendation.alternative_sizes && recommendation.alternative_sizes.length > 0 && (
        <span style={{ opacity: 0.9 }}>
          (or {recommendation.alternative_sizes.join(', ')})
        </span>
      )}
      <span style={{ fontSize: '12px', opacity: 0.9 }}>
        {Math.round(recommendation.confidence * 100)}% confidence
      </span>
      {isBoundary && (
        <span style={{ fontSize: '11px', opacity: 0.8 }}>
          (near boundary)
        </span>
      )}
    </div>
  )
}

