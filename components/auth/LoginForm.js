/**
 * ============================================================================
 * LOGIN FORM COMPONENT
 * ============================================================================
 * 
 * This component provides user authentication functionality.
 * Users can log in with their email and password.
 * 
 * WHAT IT DOES:
 * 1. Displays login form with email and password fields
 * 2. Validates user credentials via API
 * 3. Stores JWT token in HTTP-only cookie
 * 4. Redirects user after successful login
 * 5. Handles admin account detection and redirects
 * 
 * FEATURES:
 * - Email and password validation
 * - Loading states during authentication
 * - Error message display
 * - Redirect support (returns to original page after login)
 * - Admin account detection
 * 
 * IMPORTANT: This is a Client Component ('use client') because it uses
 * React hooks and handles form submission.
 */

// 'use client' directive tells Next.js this is a Client Component
'use client'

// Import React hooks
// useState: Manages form state (email, password, error, loading)
import { useState } from 'react'

// Import Next.js navigation hooks
// useRouter: Provides programmatic navigation
// useSearchParams: Accesses URL query parameters (for redirect)
import { useRouter, useSearchParams } from 'next/navigation'

/**
 * LoginForm Component
 * 
 * This component renders the login form and handles authentication.
 * 
 * REDIRECT FUNCTIONALITY:
 * - Supports ?redirect=/path query parameter
 * - After login, user is redirected to the specified path
 * - Default redirect is homepage (/)
 * 
 * ADMIN ACCOUNT DETECTION:
 * - If user tries to login with admin credentials, they're redirected to admin login
 * - Prevents regular users from accessing admin panel
 * 
 * @returns {JSX.Element} Login form with email, password, and submit button
 */
export default function LoginForm() {
  // Next.js router for programmatic navigation
  const router = useRouter()
  // Access URL search parameters (for redirect query param)
  const searchParams = useSearchParams()
  // Get redirect path from URL, default to homepage
  const redirect = searchParams.get('redirect') || '/'
  
  /**
   * State Management
   * 
   * email: User's email address (controlled input)
   * password: User's password (controlled input)
   * error: Error message to display (empty string if no error)
   * loading: Loading state (true during API call, false otherwise)
   */
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  /**
   * handleSubmit Function
   * 
   * Handles form submission and authentication.
   * 
   * WHAT IT DOES:
   * 1. Prevents default form submission
   * 2. Clears previous errors
   * 3. Sets loading state to true
   * 4. Sends login request to API
   * 5. Handles success/error responses
   * 6. Redirects user on success
   * 
   * AUTHENTICATION FLOW:
   * - API validates credentials
   * - If valid, JWT token is stored in HTTP-only cookie
   * - User is redirected to original page or homepage
   * 
   * ERROR HANDLING:
   * - Network errors: Generic error message
   * - Invalid credentials: Error message from API
   * - Admin account: Redirects to admin login page
   * 
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault() // Prevent default form submission (page reload)
    setError('') // Clear any previous errors
    setLoading(true) // Show loading state

    try {
      // Send login request to API endpoint
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // JSON request body
        },
        credentials: 'include', // Include cookies for JWT token storage
        body: JSON.stringify({ email, password }), // Send email and password
      })

      // Parse JSON response
      const data = await response.json()

      if (response.ok && data.success) {
        // Login successful - redirect to original page or homepage
        router.push(redirect) // Navigate to redirect path
        router.refresh() // Refresh page to update auth state
      } else {
        // Login failed - handle different error types
        
        // Check if this is an admin account that needs to use admin login
        // Admin accounts should use /admin/login, not regular login
        if (data.error?.code === 'ADMIN_ACCOUNT' && data.error?.redirectTo) {
          // Redirect to admin login page using full page reload
          // window.location.href ensures cookies are properly set
          window.location.href = data.error.redirectTo
          return
        }
        
        // Display error message from API or generic message
        setError(data.error?.message || 'Login failed. Please try again.')
      }
    } catch (err) {
      // Handle network errors or other exceptions
      // Don't log to console for expected failures (security best practice)
      setError('An error occurred. Please try again.')
    } finally {
      // Always set loading to false, even if request fails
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
        <label htmlFor="email" className="visually-hidden">Email Address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="mehraa-auth-input"
          placeholder="Email Address"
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
          minLength={8}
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

