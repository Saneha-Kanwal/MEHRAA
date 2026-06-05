'use client'

import Link from 'next/link'
import Image from 'next/image'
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
      if (!isAdminRoute) {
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

  const userDisplayName =
    user?.name ||
    user?.username ||
    (user?.email ? user.email.split('@')[0] : 'Account')

  return (
    <header className="modern-navbar-header" ref={navbarRef}>
      <nav className="modern-navbar">
        <div className="modern-navbar-container">
          <Link className="modern-navbar-brand" href="/" onClick={() => setIsMenuOpen(false)}>
            <span className="modern-brand-logo-wrap">
              <Image src="/images/mehraa-logo-user.png" alt="Mehraa logo" width={57} height={57} />
            </span>
            <span className="modern-brand-text">MEHRAA </span>
          </Link>

          <ul className="modern-nav-links">
            <li><Link className="modern-nav-link" href="/">Home</Link></li>
            <li><Link className="modern-nav-link" href="/products">Products</Link></li>
            <li><Link className="modern-nav-link" href="/about">About</Link></li>
          </ul>

          <form className="modern-search-form" onSubmit={handleSearch}>
            <div className="modern-search-wrapper">
              <input
                className="modern-search-input"
                type="search"
                name="search"
                placeholder="Search dresses..."
                aria-label="Search products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="modern-search-btn modern-search-icon-btn" type="submit" aria-label="Search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </button>
            </div>
          </form>

          <div className="modern-navbar-actions">
            {!admin && (
              <Link className="modern-nav-action-btn modern-cart-icon-btn" href="/cart" aria-label="Open cart">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 7h12l-1.1 11H7.1L6 7Z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
                {user && (
                  <span className="modern-cart-badge" aria-label={`${cartCount} item${cartCount === 1 ? '' : 's'} in cart`}>
                    {cartCount || 0}
                  </span>
                )}
              </Link>
            )}
            <div className="modern-theme-toggle-wrapper"><ThemeToggle /></div>
            {user ? (
              <div className="modern-user-dropdown" ref={dropdownRef}>
                <button className="modern-user-menu-btn" type="button" onClick={toggleDropdown} aria-expanded={isDropdownOpen}>
                  <span className="modern-user-name">{userDisplayName}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {isDropdownOpen && (
                  <div className="modern-user-dropdown-menu">
                    <Link href="/profile" className="modern-user-dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                      View Profile
                    </Link>
                    <Link href="/profile/orders" className="modern-user-dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                      My Orders (History)
                    </Link>
                    <Link href="/favorites" className="modern-user-dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                      Favourite
                    </Link>
                    <button className="modern-user-dropdown-item modern-user-dropdown-logout" onClick={handleLogout} type="button">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : admin ? (
              <button className="modern-login-btn" onClick={handleLogout}>Logout</button>
            ) : (
              <div className="modern-auth-buttons">
                <Link className="modern-login-btn" href="/login">Login</Link>
                <Link className="modern-signup-btn-link" href="/register">
                  <button className="modern-signup-btn" type="button">Sign Up</button>
                </Link>
              </div>
            )}
          </div>

          <button
            className={`modern-mobile-toggle ${isMenuOpen ? 'active' : ''}`}
            type="button"
            onClick={toggleMenu}
            aria-label="Toggle navigation"
          >
            <span></span><span></span><span></span>
          </button>
        </div>

        {isMenuOpen && (
          <div className="modern-mobile-menu">
            <div className="modern-mobile-menu-content">
              <Link className="modern-mobile-nav-link" href="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
              <Link className="modern-mobile-nav-link" href="/products" onClick={() => setIsMenuOpen(false)}>Products</Link>
              <Link className="modern-mobile-nav-link" href="/about" onClick={() => setIsMenuOpen(false)}>About</Link>
              {!admin && <Link className="modern-mobile-nav-link" href="/cart" onClick={() => setIsMenuOpen(false)}>Cart {cartCount > 0 ? `(${cartCount})` : ''}</Link>}
              {!admin && user && (
                <>
                  <Link className="modern-mobile-nav-link" href="/profile" onClick={() => setIsMenuOpen(false)}>View Profile</Link>
                  <Link className="modern-mobile-nav-link" href="/profile/orders" onClick={() => setIsMenuOpen(false)}>My Orders (History)</Link>
                  <Link className="modern-mobile-nav-link" href="/favorites" onClick={() => setIsMenuOpen(false)}>Favourite</Link>
                  <button
                    type="button"
                    className="modern-mobile-signup-btn"
                    onClick={async () => {
                      await handleLogout()
                    }}
                  >
                    Logout
                  </button>
                </>
              )}
              {!admin && !user && (
                <div className="modern-mobile-auth">
                  <Link className="modern-mobile-login-btn" href="/login" onClick={() => setIsMenuOpen(false)}>Login</Link>
                  <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                    <button className="modern-mobile-signup-btn" type="button">Sign Up</button>
                  </Link>
                </div>
              )}
              {admin && (
                <button
                  type="button"
                  className="modern-mobile-signup-btn"
                  onClick={async () => {
                    await handleLogout()
                  }}
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
