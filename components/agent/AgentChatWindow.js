'use client'

import { useState, useEffect, useRef } from 'react'
import AgentMessage from './AgentMessage'
import AgentInput from './AgentInput'
import AgentProductCard from './AgentProductCard'

export default function AgentChatWindow({ onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! Welcome to Elegance Boutique Customer Support. How may we assist you today?',
      timestamp: new Date().toISOString()
    }
  ])
  const [sessionId, setSessionId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentProducts, setCurrentProducts] = useState([])
  const [pendingSlots, setPendingSlots] = useState([])
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, currentProducts])

  const handleSendMessage = async (text) => {
    if (!text.trim() || isLoading) return

    // Add user message
    const userMessage = {
      role: 'user',
      text: text.trim(),
      timestamp: new Date().toISOString()
    }
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text.trim(),
          session_id: sessionId
        })
      })

      const data = await response.json()

      if (data.success) {
        // Update session ID
        if (data.session_id) {
          setSessionId(data.session_id)
        }

        // Add assistant messages
        if (data.messages && data.messages.length > 0) {
          data.messages.forEach(msg => {
            setMessages(prev => [...prev, {
              role: 'assistant',
              text: msg.text,
              timestamp: new Date().toISOString(),
              type: msg.type
            }])
          })
        }

        // Handle size recommendation display
        if (data.size_recommendation) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            text: `Size Recommendation: ${data.size_recommendation.recommended_size} (Confidence: ${Math.round(data.size_recommendation.confidence * 100)}%)`,
            timestamp: new Date().toISOString(),
            size_recommendation: data.size_recommendation
          }])
        }

        // Handle products display
        if (data.products && data.products.length > 0) {
          const productsWithHints = data.products.map(product => ({
            ...product,
            size_hint: product.size_hint || null
          }))
          setCurrentProducts(productsWithHints)
        } else {
          setCurrentProducts([])
        }

        // Handle pending slots for clarification
        if (data.pending_slots && data.pending_slots.length > 0) {
          setPendingSlots(data.pending_slots)
        } else {
          setPendingSlots([])
        }
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          text: data.user_message || 'Sorry, something went wrong. Please try again.',
          timestamp: new Date().toISOString(),
          isError: true
        }])
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: 'Sorry — thoda masla aa gaya, please try again.',
        timestamp: new Date().toISOString(),
        isError: true
      }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="elegance-chat-window"
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '380px',
        maxWidth: 'calc(100vw - 40px)',
        height: '600px',
        maxHeight: 'calc(100vh - 40px)',
        backgroundColor: 'var(--bg-primary)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1001,
        overflow: 'hidden',
        animation: 'slideInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        border: '1px solid rgba(255, 107, 157, 0.2)'
      }}
    >
      {/* Elegance Boutique Style Header - Pink Theme */}
      <div
        className="elegance-chat-header"
        style={{
          padding: '16px 20px',
          background: 'linear-gradient(135deg, var(--primary-color, #ff6b9d) 0%, var(--primary-dark, #e55a8a) 100%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: 'none',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          {/* Style Icon */}
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            animation: 'pulse 2s ease-in-out infinite'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
              <line x1="7" y1="7" x2="7.01" y2="7"></line>
            </svg>
          </div>
          
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ 
              margin: 0, 
              fontSize: '16px', 
              fontWeight: '700',
              lineHeight: '1.3'
            }}>
              Style & Size Assistant
            </h3>
            <p style={{ 
              margin: '4px 0 0 0', 
              fontSize: '12px', 
              opacity: 0.95,
              fontWeight: '400'
            }}>
              I can help with size recommendations & product search
            </p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '8px',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            flexShrink: 0,
            marginLeft: '12px'
          }}
          aria-label="Close chat"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'
            e.currentTarget.style.transform = 'rotate(90deg)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
            e.currentTarget.style.transform = 'rotate(0deg)'
          }}
        >
          ×
        </button>
      </div>

      {/* Messages Area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          background: `linear-gradient(to bottom, var(--bg-primary), var(--bg-light))`
        }}
      >
        {messages.map((message, index) => (
          <div key={index} style={{ animation: `messageSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.05}s both` }}>
            <AgentMessage message={message} />
          </div>
        ))}
        
        {/* Product Cards */}
        {currentProducts.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            {currentProducts.map((product, index) => (
              <div key={product.id || index} style={{ animation: `messageSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.1}s both` }}>
                <AgentProductCard 
                  product={product} 
                  sizeHint={product.size_hint || null}
                />
              </div>
            ))}
          </div>
        )}
        
        {/* Typing Indicator */}
        {isLoading && (
          <div style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px',
            animation: 'fadeIn 0.3s ease-out'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--bg-secondary, #f8f9fa)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary-color, #ff6b9d)" strokeWidth="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
              </svg>
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color, #ff6b9d)',
                animation: 'typing 1.4s infinite',
                animationDelay: '0s',
                boxShadow: '0 0 8px rgba(255, 107, 157, 0.4)'
              }}></span>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color, #ff6b9d)',
                animation: 'typing 1.4s infinite',
                animationDelay: '0.2s',
                boxShadow: '0 0 8px rgba(255, 107, 157, 0.4)'
              }}></span>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color, #ff6b9d)',
                animation: 'typing 1.4s infinite',
                animationDelay: '0.4s',
                boxShadow: '0 0 8px rgba(255, 107, 157, 0.4)'
              }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Buttons */}
      {pendingSlots.length > 0 && (
        <div style={{ 
          padding: '12px 16px', 
          borderTop: '1px solid var(--border-color, #e9ecef)', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '10px',
          background: 'var(--bg-primary)',
          animation: 'slideInUp 0.3s ease-out'
        }}>
          {pendingSlots.includes('body_shape') && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary, #7f8c8d)', width: '100%', fontWeight: '500' }}>Select body shape:</span>
              {['pear', 'apple', 'hourglass', 'rectangle'].map((shape, idx) => (
                <button
                  key={shape}
                  onClick={() => handleSendMessage(shape)}
                  style={{
                    padding: '6px 14px',
                    fontSize: '12px',
                    border: '2px solid var(--border-color, #e9ecef)',
                    borderRadius: '20px',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary, #2c3e50)',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: '500',
                    transition: 'all 0.3s ease',
                    animation: `fadeInScale 0.3s ease-out ${idx * 0.1}s both`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary-color, #ff6b9d)'
                    e.currentTarget.style.backgroundColor = 'var(--primary-color, #ff6b9d)'
                    e.currentTarget.style.color = 'white'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color, #e9ecef)'
                    e.currentTarget.style.backgroundColor = 'var(--bg-primary)'
                    e.currentTarget.style.color = 'var(--text-primary, #2c3e50)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {shape}
                </button>
              ))}
            </div>
          )}
          {pendingSlots.includes('fit_preference') && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary, #7f8c8d)', width: '100%', fontWeight: '500' }}>Select fit preference:</span>
              {['loose', 'regular', 'tight'].map((fit, idx) => (
                <button
                  key={fit}
                  onClick={() => handleSendMessage(fit)}
                  style={{
                    padding: '6px 14px',
                    fontSize: '12px',
                    border: '2px solid var(--border-color, #e9ecef)',
                    borderRadius: '20px',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary, #2c3e50)',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: '500',
                    transition: 'all 0.3s ease',
                    animation: `fadeInScale 0.3s ease-out ${idx * 0.1}s both`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary-color, #ff6b9d)'
                    e.currentTarget.style.backgroundColor = 'var(--primary-color, #ff6b9d)'
                    e.currentTarget.style.color = 'white'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color, #e9ecef)'
                    e.currentTarget.style.backgroundColor = 'var(--bg-primary)'
                    e.currentTarget.style.color = 'var(--text-primary, #2c3e50)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {fit}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Input */}
      <AgentInput onSend={handleSendMessage} disabled={isLoading} />
      
      {/* Footer */}
      <div style={{
        padding: '8px 16px',
        borderTop: '1px solid var(--border-color, #e9ecef)',
        background: 'var(--bg-primary)',
        fontSize: '10px',
        color: 'var(--text-secondary, #9ca3af)',
        textAlign: 'center'
      }}>
        Powered by Elegance Boutique
      </div>
    </div>
  )
}
