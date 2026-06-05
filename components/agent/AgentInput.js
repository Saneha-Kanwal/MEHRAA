'use client'

import { useState } from 'react'

export default function AgentInput({ onSend, disabled = false }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSend(input)
      setInput('')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        padding: '16px',
        borderTop: '1px solid var(--border-color, #e9ecef)',
        display: 'flex',
        gap: '8px',
        background: 'var(--bg-primary)',
        alignItems: 'center'
      }}
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type your message"
        disabled={disabled}
        style={{
          flex: 1,
          padding: '10px 14px',
          border: '1px solid var(--border-color, #e5e7eb)',
          borderRadius: '24px',
          fontSize: '14px',
          outline: 'none',
          transition: 'all 0.3s ease',
          background: 'var(--bg-light, #f9fafb)',
          color: 'var(--text-primary, #374151)'
        }}
        onFocus={(e) => {
          e.target.style.borderColor = 'var(--primary-color, #6D1818)'
          e.target.style.background = 'var(--bg-primary)'
          e.target.style.boxShadow = '0 0 0 3px rgba(255, 107, 157, 0.1)'
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'var(--border-color, #e5e7eb)'
          e.target.style.background = 'var(--bg-light, #f9fafb)'
          e.target.style.boxShadow = 'none'
        }}
      />
      
      <button
        type="submit"
        disabled={disabled || !input.trim()}
        style={{
          padding: '10px 20px',
          background: disabled || !input.trim() 
            ? 'var(--text-light, #e5e7eb)' 
            : 'linear-gradient(135deg, var(--primary-color, #6D1818) 0%, var(--primary-dark, #561212) 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '24px',
          cursor: disabled || !input.trim() ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          transition: 'all 0.3s ease',
          boxShadow: disabled || !input.trim() 
            ? 'none' 
            : '0 2px 8px rgba(255, 107, 157, 0.3)',
          flexShrink: 0,
          marginRight: '10px',
        }}
        onMouseEnter={(e) => {
          if (!disabled && input.trim()) {
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 157, 0.4)'
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled && input.trim()) {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(255, 107, 157, 0.3)'
          }
        }}
      >
        {disabled ? 'Sending...' : 'Send'}
      </button>
    </form>
  )
}
