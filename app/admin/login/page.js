import AdminLoginForm from '../../../components/admin/AdminLoginForm'

export const metadata = {
  title: 'Admin Login - Elegance Boutique',
  description: 'Admin login page',
}

export default function AdminLoginPage() {
  // Don't check auth here - let middleware handle it
  // If user is logged in, they won't reach this page due to middleware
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
            <h1 className="auth-title">Admin Login</h1>
            <p className="auth-subtitle">Sign in to access the admin dashboard</p>
          </div>
          <div className="auth-card-body">
            <AdminLoginForm />
            <div className="auth-footer">
              <span className="auth-footer-text">Customer?</span>
              <a href="/login" className="auth-footer-link">Login here</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
