'use client'

import { useState, useEffect, useRef } from 'react'
import AgentMessage from '@/components/agent/AgentMessage'
import AgentInput from '@/components/agent/AgentInput'
import AgentProductCard from '@/components/agent/AgentProductCard'

export default function AgentPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Assalam-o-Alaikum! Main aapki Style & Size Assistant hoon. Main aapko size recommendations de sakti hoon ya products dhundh sakti hoon. Kaise madad kar sakti hoon?',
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
        if (data.session_id) {
          setSessionId(data.session_id)
        }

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

        if (data.size_recommendation) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            text: `Size Recommendation: ${data.size_recommendation.recommended_size} (Confidence: ${Math.round(data.size_recommendation.confidence * 100)}%)`,
            timestamp: new Date().toISOString(),
            size_recommendation: data.size_recommendation
          }])
        }

        if (data.products && data.products.length > 0) {
          const productsWithHints = data.products.map(product => ({
            ...product,
            size_hint: product.size_hint || null
          }))
          setCurrentProducts(productsWithHints)
        } else {
          setCurrentProducts([])
        }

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
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-xl-7">
          <div className="card shadow-lg">
            <div className="card-header" style={{ backgroundColor: 'var(--primary-color, #ff6b9d)', color: 'white' }}>
              <h2 className="mb-0">Style & Size Assistant</h2>
              <p className="mb-0" style={{ fontSize: '14px', opacity: 0.9 }}>
                Get personalized size recommendations and find products
              </p>
            </div>
            <div className="card-body" style={{ height: '600px', display: 'flex', flexDirection: 'column', padding: 0 }}>
              {/* Messages */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                {messages.map((message, index) => (
                  <AgentMessage key={index} message={message} />
                ))}
                
                {/* Product Cards */}
                {currentProducts.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    {currentProducts.map((product, index) => (
                      <AgentProductCard 
                        key={product.id || index} 
                        product={product} 
                        sizeHint={product.size_hint || null}
                      />
                    ))}
                  </div>
                )}
                
                {isLoading && (
                  <div style={{ textAlign: 'center', color: 'var(--text-secondary, #7f8c8d)' }}>
                    <span>Typing...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Action Buttons */}
              {pendingSlots.length > 0 && (
                <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color, #e9ecef)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {pendingSlots.includes('body_shape') && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary, #7f8c8d)', fontWeight: '500' }}>Body shape:</span>
                      {['pear', 'apple', 'hourglass', 'rectangle'].map(shape => (
                        <button
                          key={shape}
                          onClick={() => handleSendMessage(shape)}
                          className="btn btn-sm btn-outline-primary"
                          style={{ textTransform: 'capitalize' }}
                        >
                          {shape}
                        </button>
                      ))}
                    </div>
                  )}
                  {pendingSlots.includes('fit_preference') && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary, #7f8c8d)', fontWeight: '500' }}>Fit preference:</span>
                      {['loose', 'regular', 'tight'].map(fit => (
                        <button
                          key={fit}
                          onClick={() => handleSendMessage(fit)}
                          className="btn btn-sm btn-outline-primary"
                          style={{ textTransform: 'capitalize' }}
                        >
                          {fit}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Input */}
              <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-color, #e9ecef)' }}>
                <AgentInput onSend={handleSendMessage} disabled={isLoading} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

