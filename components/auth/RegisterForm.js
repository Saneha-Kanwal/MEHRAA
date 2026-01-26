/**
 * ============================================================================
 * REGISTER FORM COMPONENT
 * ============================================================================
 * 
 * This component provides user registration functionality.
 * New users can create an account with their name, email, and password.
 * 
 * WHAT IT DOES:
 * 1. Displays registration form with name, email, and password fields
 * 2. Validates form data (required fields, email format, password length)
 * 3. Creates new user account via API
 * 4. Redirects user to homepage after successful registration
 * 
 * FEATURES:
 * - Name, email, and password fields
 * - Client-side validation (required fields, min password length)
 * - Loading states during registration
 * - Error message display
 * - Automatic redirect after successful registration
 * 
 * VALIDATION:
 * - Name: Required, max 100 characters
 * - Email: Required, must be valid email format
 * - Password: Required, minimum 8 characters
 * 
 * IMPORTANT: This is a Client Component ('use client') because it uses
 * React hooks and handles form submission.
 */

// 'use client' directive tells Next.js this is a Client Component
'use client'

// Import React hooks
// useState: Manages form state (formData, error, loading)
import { useState } from 'react'

// Import Next.js navigation hooks
// useRouter: Provides programmatic navigation
import { useRouter } from 'next/navigation'

// Import Next.js Link component for client-side navigation
import Link from 'next/link'

/**
 * RegisterForm Component
 * 
 * This component renders the registration form and handles user account creation.
 * 
 * REGISTRATION FLOW:
 * 1. User fills out form (name, email, password)
 * 2. Form is validated (client-side)
 * 3. Registration request is sent to API
 * 4. If successful, user is redirected to homepage
 * 5. If failed, error message is displayed
 * 
 * SECURITY:
 * - Password is sent securely to API (HTTPS in production)
 * - Password is hashed on server side (never stored in plain text)
 * - Email validation prevents invalid email addresses
 * 
 * @returns {JSX.Element} Registration form with name, email, password, and submit button
 */
export default function RegisterForm() {
  // Next.js router for programmatic navigation
  const router = useRouter()
  
  /**
   * State Management
   * 
   * formData: Object containing form field values
   *   - email: User's email address
   *   - password: User's password
   *   - name: User's full name
   * 
   * error: Error message to display (empty string if no error)
   * loading: Loading state (true during API call, false otherwise)
   */
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  /**
   * handleChange Function
   * 
   * Handles input field changes and updates form state.
   * 
   * WHAT IT DOES:
   * 1. Gets the field name and value from the event
   * 2. Updates formData state with new value
   * 3. Preserves other form fields using spread operator
   * 
   * WHY THIS APPROACH:
   * - Single handler for all form fields
   * - Uses field name to identify which field changed
   * - Spread operator preserves other field values
   * 
   * @param {Event} e - Change event from input field
   */
  const handleChange = (e) => {
    setFormData({
      ...formData, // Preserve existing form data
      [e.target.name]: e.target.value, // Update the changed field
    })
  }

  /**
   * handleSubmit Function
   * 
   * Handles form submission and user registration.
   * 
   * WHAT IT DOES:
   * 1. Prevents default form submission
   * 2. Clears previous errors
   * 3. Sets loading state to true
   * 4. Sends registration request to API
   * 5. Handles success/error responses
   * 6. Redirects user to homepage on success
   * 
   * REGISTRATION FLOW:
   * - API validates form data
   * - Checks if email already exists
   * - Creates new user account
   * - Hashes password securely
   * - Returns success response
   * 
   * ERROR HANDLING:
   * - Network errors: Generic error message
   * - Validation errors: Error message from API
   * - Duplicate email: Error message from API
   * 
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault() // Prevent default form submission (page reload)
    setError('') // Clear any previous errors
    setLoading(true) // Show loading state

    try {
      // Send registration request to API endpoint
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // JSON request body
        },
        body: JSON.stringify(formData), // Send form data (name, email, password)
      })

      // Parse JSON response
      const data = await response.json()

      if (response.ok && data.success) {
        // Registration successful - redirect to homepage
        router.push('/') // Navigate to homepage
        router.refresh() // Refresh page to update auth state
      } else {
        // Registration failed - display error message
        // Error message comes from API (e.g., "Email already exists")
        setError(data.error?.message || 'Registration failed. Please try again.')
      }
    } catch (err) {
      // Handle network errors or other exceptions
      setError('An error occurred. Please try again.')
    } finally {
      // Always set loading to false, even if request fails
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      {error && (
        <div className="auth-error" role="alert">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{error}</span>
        </div>
      )}
      
      <div className="auth-form-group">
        <label htmlFor="name" className="auth-label">
          Full Name
        </label>
        <input
          type="text"
          className="auth-input"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          maxLength={100}
          disabled={loading}
          placeholder="Enter your full name"
        />
      </div>

      <div className="auth-form-group">
        <label htmlFor="email" className="auth-label">
          Email
        </label>
        <input
          type="email"
          className="auth-input"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="Enter your email"
        />
      </div>

      <div className="auth-form-group">
        <label htmlFor="password" className="auth-label">
          Password
        </label>
        <input
          type="password"
          className="auth-input"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          disabled={loading}
          minLength={8}
          placeholder="Enter your password"
        />
        <small className="auth-help-text">
          Password must be at least 8 characters
        </small>
      </div>

      <button
        type="submit"
        className="auth-submit-btn"
        disabled={loading}
      >
        {loading ? (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="auth-spinner">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <span>Creating account...</span>
          </>
        ) : (
          <span>Register</span>
        )}
      </button>
    </form>
  )
}

