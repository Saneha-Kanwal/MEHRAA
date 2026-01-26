'use client'

export default function AgentMessage({ message }) {
  const isUser = message.role === 'user'
  const timestamp = message.timestamp ? new Date(message.timestamp).toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  }) : ''
  
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '12px',
        animation: 'messageSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* Elegance Boutique Style: User messages right (pink), Agent messages left (white) */}
      <div
        style={{
          maxWidth: '75%',
          padding: '10px 14px',
          borderRadius: '18px',
          backgroundColor: isUser 
            ? 'var(--primary-color, #ff6b9d)' 
            : 'var(--bg-primary)',
          color: isUser ? 'white' : 'var(--text-primary, #374151)',
          fontSize: '14px',
          lineHeight: '1.5',
          wordWrap: 'break-word',
          boxShadow: isUser 
            ? '0 2px 8px rgba(255, 107, 157, 0.3)' 
            : '0 2px 4px rgba(0, 0, 0, 0.05)',
          border: !isUser ? '1px solid var(--border-color, #e5e7eb)' : 'none',
          borderBottomRightRadius: isUser ? '4px' : '18px',
          borderBottomLeftRadius: isUser ? '18px' : '4px',
          transition: 'all 0.3s ease',
          position: 'relative'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = isUser 
            ? '0 4px 12px rgba(255, 107, 157, 0.4)' 
            : '0 4px 8px rgba(0, 0, 0, 0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = isUser 
            ? '0 2px 8px rgba(255, 107, 157, 0.3)' 
            : '0 2px 4px rgba(0, 0, 0, 0.05)'
        }}
      >
        <p style={{ margin: 0, whiteSpace: 'pre-wrap', fontWeight: isUser ? '500' : '400' }}>
          {message.text}
        </p>
        
        {/* Timestamp */}
        {timestamp && (
          <div style={{
            fontSize: '11px',
            color: isUser ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-secondary, #9ca3af)',
            marginTop: '6px',
            textAlign: isUser ? 'right' : 'left'
          }}>
            {timestamp}
          </div>
        )}
        
        {/* Size Recommendation Badge */}
        {message.size_recommendation && (
          <div
            style={{
              marginTop: '10px',
              padding: '8px 12px',
              background: isUser 
                ? 'rgba(255, 255, 255, 0.2)' 
                : 'linear-gradient(135deg, rgba(255, 107, 157, 0.1) 0%, rgba(255, 107, 157, 0.2) 100%)',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: '600',
              color: isUser ? 'white' : 'var(--primary-color, #ff6b9d)',
              border: isUser ? 'none' : '1px solid rgba(255, 107, 157, 0.2)',
              animation: 'fadeInScale 0.4s ease-out'
            }}
          >
            <strong>Size: {message.size_recommendation.recommended_size}</strong>
            {message.size_recommendation.alternative_sizes && message.size_recommendation.alternative_sizes.length > 0 && (
              <span> (or {message.size_recommendation.alternative_sizes.join(', ')})</span>
            )}
            <br />
            <span style={{ opacity: 0.8, fontSize: '11px' }}>
              Confidence: {Math.round(message.size_recommendation.confidence * 100)}%
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
