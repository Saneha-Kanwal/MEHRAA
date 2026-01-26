'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import ThemeToggle from '../ui/ThemeToggle'

export default function Header() {
  const [user, setUser] = useState(null)
  const [admin, setAdmin] = useState(null)
  const [cartCount, setCartCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const navbarRef = useRef(null)
  const dropdownRef = useRef(null)
  const isAdminRoute = pathname?.startsWith('/admin')

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false)
    setIsDropdownOpen(false)
  }, [pathname])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setIsMenuOpen(false)
        setIsDropdownOpen(false)
      }
    }

    if (isMenuOpen || isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isMenuOpen, isDropdownOpen])

  const fetchCartCount = async (signal) => {
    try {
      const res = await fetch('/api/cart', {
        signal,
        credentials: 'include',
      })
      if (res.ok) {
        const cartData = await res.json()
        if (cartData && cartData.success && cartData.cart) {
          const count = cartData.cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0
          setCartCount(count)
        } else {
          setCartCount(0)
        }
      } else {
        setCartCount(0)
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setCartCount(0)
      }
    }
  }

  useEffect(() => {
    const abortController = new AbortController()
    
    // Check if we're on admin route
    if (isAdminRoute && pathname !== '/admin/login') {
      // Check admin auth
      fetch('/api/auth/admin/me', {
        signal: abortController.signal,
        credentials: 'include',
        cache: 'no-store',
      })
        .then((res) => {
          if (!res.ok) {
            setAdmin(null)
            return null
          }
          return res.json()
        })
        .then((data) => {
          if (data && data.success && data.admin) {
            setAdmin(data.admin)
            setUser(null)
          } else {
            setAdmin(null)
          }
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            // Silently handle
          }
          setAdmin(null)
        })
    } else {
      // Check regular user auth
      fetch('/api/auth/me', {
        signal: abortController.signal,
        credentials: 'include',
      })
        .then((res) => {
          if (!res.ok) {
            setUser(null)
            setCartCount(0)
            return null
          }
          return res.json()
        })
        .then((data) => {
          if (data && data.success && data.user) {
            setUser(data.user)
            fetchCartCount(abortController.signal)
          } else {
            setUser(null)
            setCartCount(0)
          }
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            // Silently handle
          }
          setUser(null)
          setCartCount(0)
        })
    }
    
    const handleCartUpdate = () => {
      if (user && !isAdminRoute) {
        fetchCartCount(abortController.signal)
      }
    }
    window.addEventListener('cartUpdated', handleCartUpdate)
    
    return () => {
      abortController.abort()
      window.removeEventListener('cartUpdated', handleCartUpdate)
    }
  }, [user, isAdminRoute, pathname])

  const handleLogout = async () => {
    try {
      if (admin) {
        // Admin logout
        await fetch('/api/auth/admin/logout', { 
          method: 'POST',
          credentials: 'include',
        })
        setAdmin(null)
        setIsMenuOpen(false)
        setIsDropdownOpen(false)
        window.location.href = '/admin/login'
      } else {
        // User logout
        await fetch('/api/auth/logout', { 
          method: 'POST',
          credentials: 'include',
        })
        setUser(null)
        setCartCount(0)
        setIsMenuOpen(false)
        setIsDropdownOpen(false)
        window.location.href = '/'
      }
    } catch (error) {
      console.error('Logout error:', error)
      if (admin) {
        setAdmin(null)
        setIsMenuOpen(false)
        setIsDropdownOpen(false)
        window.location.href = '/admin/login'
      } else {
        setUser(null)
        setCartCount(0)
        setIsMenuOpen(false)
        setIsDropdownOpen(false)
        window.location.href = '/'
      }
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery && searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setIsMenuOpen(false)
    }
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen)
  }

  return (
    <header className="modern-navbar-header" ref={navbarRef}>
      <nav className="modern-navbar">
        <div className="modern-navbar-container">
          {/* Brand */}
          <Link className="modern-navbar-brand" href="/" onClick={() => setIsMenuOpen(false)}>
            <div className="modern-brand-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                <path d="M2 17l10 5 10-5"></path>
                <path d="M2 12l10 5 10-5"></path>
              </svg>
            </div>
            <span className="modern-brand-text">Elegance Boutique</span>
          </Link>
          
          {/* Desktop Navigation Links */}
          <ul className="modern-nav-links">
            <li>
              <Link 
                className="modern-nav-link" 
                href="/products"
                onClick={() => setIsMenuOpen(false)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
                <span>Products</span>
              </Link>
            </li>
            <li>
              <Link 
                className="modern-nav-link" 
                href="/about"
                onClick={() => setIsMenuOpen(false)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                <span>About</span>
              </Link>
            </li>
          </ul>
          
          {/* Search Bar */}
          <form 
            className="modern-search-form" 
            onSubmit={handleSearch}
          >
            <div className="modern-search-wrapper">
              <svg className="modern-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              <input
                className="modern-search-input"
                type="search"
                name="search"
                placeholder="Search products..."
                aria-label="Search products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="modern-search-btn" type="submit" aria-label="Search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
              </button>
            </div>
          </form>

          {/* Right Side Actions */}
          <div className="modern-navbar-actions">
            {/* Cart - Hide for admin */}
            {!admin && (
              <Link 
                className="modern-nav-action-btn modern-cart-btn" 
                href="/cart"
                onClick={() => setIsMenuOpen(false)}
              >
                <div className="modern-action-icon-wrapper">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  {user && cartCount > 0 && (
                    <span className="modern-cart-badge">{cartCount}</span>
                  )}
                </div>
                <span className="modern-action-text">Cart</span>
              </Link>
            )}
            
            {/* Theme Toggle */}
            <div className="modern-theme-toggle-wrapper">
              <ThemeToggle />
            </div>
            
            {/* User/Admin Menu */}
            {admin ? (
              <div className="modern-user-menu" ref={dropdownRef}>
                <button
                  className="modern-user-btn"
                  onClick={toggleDropdown}
                  aria-expanded={isDropdownOpen}
                >
                  <div className="modern-user-avatar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </div>
                  <span className="modern-user-name">{admin.email}</span>
                  <svg 
                    className={`modern-dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}
                    width="16" 
                    height="16" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                
                {isDropdownOpen && (
                  <div className="modern-dropdown-menu">
                    {isAdminRoute ? (
                      <Link 
                        className="modern-dropdown-item" 
                        href="/"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setIsDropdownOpen(false)
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                          <polyline points="9 22 9 12 15 12 15 22"></polyline>
                        </svg>
                        <span>View Site</span>
                      </Link>
                    ) : (
                      <Link 
                        className="modern-dropdown-item" 
                        href="/admin"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setIsDropdownOpen(false)
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="7" height="7"></rect>
                          <rect x="14" y="3" width="7" height="7"></rect>
                          <rect x="14" y="14" width="7" height="7"></rect>
                          <rect x="3" y="14" width="7" height="7"></rect>
                        </svg>
                        <span>View Dashboard</span>
                      </Link>
                    )}
                    <div className="modern-dropdown-divider"></div>
                    <button 
                      className="modern-dropdown-item modern-logout-btn" 
                      onClick={handleLogout}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : user ? (
              <div className="modern-user-menu" ref={dropdownRef}>
                <button
                  className="modern-user-btn"
                  onClick={toggleDropdown}
                  aria-expanded={isDropdownOpen}
                >
                  <div className="modern-user-avatar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </div>
                  <span className="modern-user-name">{user.name}</span>
                  <svg 
                    className={`modern-dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}
                    width="16" 
                    height="16" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                
                {isDropdownOpen && (
                  <div className="modern-dropdown-menu">
                    <Link 
                      className="modern-dropdown-item" 
                      href="/profile"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsDropdownOpen(false)
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      <span>My Profile</span>
                    </Link>
                    <Link 
                      className="modern-dropdown-item" 
                      href="/profile/orders"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsDropdownOpen(false)
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                      </svg>
                      <span>My Orders</span>
                    </Link>
                    <div className="modern-dropdown-divider"></div>
                    <button 
                      className="modern-dropdown-item modern-logout-btn" 
                      onClick={handleLogout}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="modern-auth-buttons">
                <Link 
                  className="modern-login-btn" 
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link 
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <button className="modern-signup-btn" type="button">
                    Sign Up
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            className={`modern-mobile-toggle ${isMenuOpen ? 'active' : ''}`}
            type="button"
            onClick={toggleMenu}
            aria-label="Toggle navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="modern-mobile-menu">
            <div className="modern-mobile-menu-content">
              {/* Mobile Search */}
              <form className="modern-mobile-search-form" onSubmit={handleSearch}>
                <div className="modern-search-wrapper">
                  <svg className="modern-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                  </svg>
                  <input
                    className="modern-search-input"
                    type="search"
                    name="search"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button className="modern-search-btn" type="submit">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"></circle>
                      <path d="m21 21-4.35-4.35"></path>
                    </svg>
                  </button>
                </div>
              </form>

              {/* Mobile Nav Links */}
              <div className="modern-mobile-nav-links">
                <Link 
                  className="modern-mobile-nav-link" 
                  href="/products"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7"></rect>
                    <rect x="14" y="3" width="7" height="7"></rect>
                    <rect x="14" y="14" width="7" height="7"></rect>
                    <rect x="3" y="14" width="7" height="7"></rect>
                  </svg>
                  <span>Products</span>
                </Link>
                <Link 
                  className="modern-mobile-nav-link" 
                  href="/about"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                  </svg>
                  <span>About</span>
                </Link>
                {user && (
                  <Link 
                    className="modern-mobile-nav-link" 
                    href="/profile/orders"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                      <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                    </svg>
                    <span>My Orders</span>
                  </Link>
                )}
              </div>

              {/* Mobile Actions */}
              <div className="modern-mobile-actions">
                {!admin && (
                  <Link 
                    className="modern-mobile-action-btn" 
                    href="/cart"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="modern-action-icon-wrapper">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                      </svg>
                      {user && cartCount > 0 && (
                        <span className="modern-cart-badge">{cartCount}</span>
                      )}
                    </div>
                    <span>Cart</span>
                  </Link>
                )}
                
                <div className="modern-mobile-theme-toggle">
                  <ThemeToggle />
                </div>

                {(admin || user) && (
                  <button 
                    className="modern-mobile-logout-btn" 
                    onClick={handleLogout}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                      <polyline points="16 17 21 12 16 7"></polyline>
                      <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                    <span>Logout</span>
                  </button>
                )}

                {!admin && !user && (
                  <div className="modern-mobile-auth">
                    <Link 
                      className="modern-mobile-login-btn" 
                      href="/login"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link 
                      href="/register"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <button className="modern-mobile-signup-btn" type="button">
                        Sign Up
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
