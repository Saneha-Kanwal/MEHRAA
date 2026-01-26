import LoginForm from '../../../components/auth/LoginForm'
import Link from 'next/link'

// Force dynamic rendering - this page handles authentication
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Login - Elegance Boutique',
  description: 'Login to your account to shop women\'s clothing',
}

export default function LoginPage() {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-page-container">
        <div className="auth-card">
          <div className="auth-card-header">
            <div className="auth-icon-wrapper">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" y1="12" x2="3" y2="12"></line>
              </svg>
            </div>
            <h1 className="auth-title">Login</h1>
            <p className="auth-subtitle">Welcome back! Sign in to your account</p>
          </div>
          <div className="auth-card-body">
            <LoginForm />
            <div className="auth-footer">
              <span className="auth-footer-text">Admin?</span>
              <Link href="/admin/login" className="auth-footer-link">Login here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

