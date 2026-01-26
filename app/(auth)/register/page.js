import RegisterForm from '../../../components/auth/RegisterForm'
import Link from 'next/link'

// Force dynamic rendering - this page handles user registration
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Register - Elegance Boutique',
  description: 'Create an account to shop women\'s clothing',
}

export default function RegisterPage() {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-page-container">
        <div className="auth-card">
          <div className="auth-card-header">
            <div className="auth-icon-wrapper">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
            </div>
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Join us and start shopping today</p>
          </div>
          <div className="auth-card-body">
            <RegisterForm />
            <div className="auth-footer">
              <span className="auth-footer-text">Already have an account?</span>
              <Link href="/login" className="auth-footer-link">Login here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

