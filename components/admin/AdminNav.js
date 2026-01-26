'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'

export default function AdminNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [admin, setAdmin] = useState(null)

  useEffect(() => {
    // Don't check auth on login page
    if (pathname === '/admin/login') {
      return
    }

    // Check auth to get admin email for display
    // Note: Middleware already protects these routes, so we don't need to redirect on 401
    const checkAuth = async () => {
      try {
        // Wait a bit for cookies to be available after page load/redirect
        await new Promise(resolve => setTimeout(resolve, 200))
        
        const res = await fetch('/api/auth/admin/me', {
          credentials: 'include',
          cache: 'no-store',
        })

        if (res.ok) {
          const data = await res.json()
          if (data && data.success && data.admin) {
            setAdmin(data.admin)
          }
        }
        // If 401, don't redirect - middleware already handles protection
        // Just don't show admin email
      } catch (error) {
        // Silently fail - middleware handles auth
        console.error('Auth check error:', error)
      }
    }

    checkAuth()
  }, [router, pathname])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/admin/logout', { 
        method: 'POST',
        credentials: 'include',
      })
      setAdmin(null)
      window.location.href = '/admin/login'
    } catch (error) {
      console.error('Logout error:', error)
      // Still redirect even if API call fails
      setAdmin(null)
      window.location.href = '/admin/login'
    }
  }

  return (
    <nav style={{ 
      background: 'linear-gradient(135deg, var(--secondary-color) 0%, #1a252f 100%)', 
      boxShadow: 'var(--shadow-md)',
      padding: '1rem 0'
    }}>
      <div className="container-fluid">
        <div className="d-flex align-items-center justify-content-between w-100">
          <Link className="navbar-brand" href="/admin" style={{ 
            color: 'white', 
            fontSize: '1.5rem', 
            fontWeight: 700,
            textDecoration: 'none'
          }}>
            <span style={{ color: 'var(--primary-light)' }}>⚡</span> Admin Panel
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#adminNav"
            aria-controls="adminNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
            style={{ border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-sm)' }}
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>
        <div className="collapse navbar-collapse" id="adminNav">
          <ul className="navbar-nav me-auto" style={{ gap: '0.25rem', marginTop: '1rem' }}>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname === '/admin' ? 'active' : ''}`}
                href="/admin"
                style={{ 
                  color: pathname === '/admin' ? 'var(--primary-light)' : 'rgba(255,255,255,0.8)',
                  fontWeight: pathname === '/admin' ? 600 : 400,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                📊 Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname?.startsWith('/admin/products') ? 'active' : ''}`}
                href="/admin/products"
                style={{ 
                  color: pathname?.startsWith('/admin/products') ? 'var(--primary-light)' : 'rgba(255,255,255,0.8)',
                  fontWeight: pathname?.startsWith('/admin/products') ? 600 : 400,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                👕 Products
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname?.startsWith('/admin/categories') ? 'active' : ''}`}
                href="/admin/categories"
                style={{ 
                  color: pathname?.startsWith('/admin/categories') ? 'var(--primary-light)' : 'rgba(255,255,255,0.8)',
                  fontWeight: pathname?.startsWith('/admin/categories') ? 600 : 400,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                📁 Categories
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname?.startsWith('/admin/orders') ? 'active' : ''}`}
                href="/admin/orders"
                style={{ 
                  color: pathname?.startsWith('/admin/orders') ? 'var(--primary-light)' : 'rgba(255,255,255,0.8)',
                  fontWeight: pathname?.startsWith('/admin/orders') ? 600 : 400,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                📦 Orders
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname?.startsWith('/admin/settings') ? 'active' : ''}`}
                href="/admin/settings"
                style={{ 
                  color: pathname?.startsWith('/admin/settings') ? 'var(--primary-light)' : 'rgba(255,255,255,0.8)',
                  fontWeight: pathname?.startsWith('/admin/settings') ? 600 : 400,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                ⚙️ Shipping
              </Link>
            </li>
          </ul>
          <ul className="navbar-nav" style={{ gap: '0.5rem', marginTop: '1rem', alignItems: 'center' }}>
            {admin && (
              <>
                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle"
                    href="#"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    style={{ 
                      color: 'rgba(255,255,255,0.9)', 
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1rem'
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    {admin.email}
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end" style={{ 
                    border: 'none', 
                    boxShadow: 'var(--shadow-lg)', 
                    borderRadius: 'var(--radius-md)', 
                    padding: '0.5rem',
                    marginTop: '0.5rem'
                  }}>
                    <li>
                      <Link className="dropdown-item" href="/" style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                        🌐 View Site
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider" style={{ margin: '0.5rem 0' }} /></li>
                    <li>
                      <button className="dropdown-item" onClick={handleLogout} style={{ 
                        padding: '0.75rem 1rem', 
                        borderRadius: 'var(--radius-sm)', 
                        color: 'var(--danger-color)' 
                      }}>
                        🚪 Logout
                      </button>
                    </li>
                  </ul>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleLogout}
                    type="button"
                    style={{ 
                      borderColor: 'rgba(255,255,255,0.3)',
                      color: 'white'
                    }}
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  )
}

