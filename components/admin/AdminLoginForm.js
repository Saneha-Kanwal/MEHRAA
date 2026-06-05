'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for JWT
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Clear any errors
        setError('')
        
        // Log success for debugging
        console.log('✅ Login successful! Response:', data)
        
        // Wait a bit longer to ensure cookie is stored in browser
        // Then redirect with full page reload
        setTimeout(() => {
          console.log('🔄 Redirecting to /admin...')
          // Use window.location.href for full page reload
          // This ensures cookies are sent with the request
          window.location.href = '/admin'
        }, 500)
        return
      } else {
        // Handle error - don't log to console for expected failures
        setError(data.error?.message || 'Login failed. Please try again.')
      }
    } catch (err) {
      // Silently handle network errors
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mehraa-auth-form" noValidate>
      {error && (
        <div className="mehraa-auth-error" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{error}</span>
        </div>
      )}

      <div className="mehraa-auth-field">
        <label htmlFor="email" className="visually-hidden">Admin Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="mehraa-auth-input"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      <div className="mehraa-auth-field">
        <label htmlFor="password" className="visually-hidden">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="mehraa-auth-input"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      <button
        type="submit"
        className="mehraa-auth-submit"
        disabled={loading}
      >
        {loading ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mehraa-auth-spinner">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <span>Logging in…</span>
          </>
        ) : (
          <span>Login</span>
        )}
      </button>
    </form>
  )
}

