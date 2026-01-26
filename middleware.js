/**
 * ============================================================================
 * NEXT.JS MIDDLEWARE - AUTHENTICATION & AUTHORIZATION
 * ============================================================================
 * 
 * This middleware runs on every request before the page is rendered.
 * It handles authentication and authorization for protected routes.
 * 
 * HOW IT WORKS:
 * 1. Checks if the requested route requires authentication
 * 2. Extracts JWT token from cookies
 * 3. Verifies the token
 * 4. Redirects to login if authentication fails
 * 5. Allows access if authentication succeeds
 * 
 * IMPORTANT: This runs on the Edge Runtime, so we must use Edge-compatible
 * functions from './lib/auth-edge' instead of regular Node.js functions.
 */

// Import NextResponse to create HTTP responses (redirects, etc.)
import { NextResponse } from 'next/server'

// Import Edge-compatible authentication functions
// These work in the Edge Runtime (unlike regular Node.js functions)
import { verifyTokenEdge, verifyAdminTokenEdge, getTokenFromCookieEdge } from './lib/auth-edge'

/**
 * Array of routes that require user authentication
 * These routes are protected and can only be accessed by logged-in users
 * Examples: shopping cart, checkout, user profile
 */
const protectedRoutes = ['/cart', '/checkout', '/profile']

/**
 * Array of routes that require admin authentication
 * These routes are protected and can only be accessed by admin users
 * Example: admin dashboard, product management
 */
const adminRoutes = ['/admin']

/**
 * Main middleware function
 * This function is called by Next.js on every request
 * 
 * @param {Request} request - The incoming HTTP request object
 * @returns {NextResponse} - Response object (redirect or continue)
 */
export async function middleware(request) {
  // Extract the pathname from the request URL
  // Example: '/cart' or '/admin/products'
  const { pathname } = request.nextUrl

  /**
   * Check if the current route requires user authentication
   * 
   * We use Array.some() to check if the pathname starts with any of the
   * protected routes. For example:
   * - '/cart' starts with '/cart' → true
   * - '/cart/items' starts with '/cart' → true
   * - '/products' doesn't start with any protected route → false
   */
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

  /**
   * Check if the current route requires admin authentication
   * 
   * Similar to protected routes, but for admin-only routes
   * Example: '/admin' or '/admin/products' both match
   */
  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route))

  /**
   * ========================================================================
   * ADMIN ROUTE PROTECTION
   * ========================================================================
   * 
   * Handle admin routes (except the login page itself)
   * If user tries to access admin routes without being logged in as admin,
   * redirect them to the admin login page
   */
  if (isAdminRoute && pathname !== '/admin/login') {
    // Get the cookie header from the request
    // Cookies contain the authentication token
    const cookieHeader = request.headers.get('cookie') || ''
    
    // Extract the admin token from cookies
    // The token is stored in a cookie named 'adminToken'
    const adminToken = getTokenFromCookieEdge(request, 'adminToken')
    
    // If no admin token is found, the user is not authenticated
    if (!adminToken) {
      // Log the authentication failure for debugging (development only)
      console.log('❌ Middleware: No adminToken found for path:', pathname)
      console.log('   Cookie header:', cookieHeader || 'None')
      console.log('   All cookies:', cookieHeader.split(';').map(c => c.trim()).join(', ') || 'None')
      
      // Create a redirect response to the admin login page
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      return NextResponse.redirect(url)
    }

    // Verify the admin token
    // This checks if the token is valid and hasn't expired
    const decoded = await verifyAdminTokenEdge(adminToken)

    // If token is invalid or doesn't have admin type, deny access
    if (!decoded || decoded.type !== 'admin') {
      console.log('❌ Middleware: Invalid adminToken for path:', pathname)
      console.log('   Token found but invalid. Token preview:', adminToken.substring(0, 20) + '...')
      
      // Clear the invalid token cookie to prevent future attempts
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      const response = NextResponse.redirect(url)
      response.cookies.delete('adminToken')
      return response
    }

    // Token is valid and user is authenticated as admin
    // Allow access to the requested route
    console.log('✅ Middleware: Admin authenticated for path:', pathname)
    return NextResponse.next()
  }

  /**
   * ========================================================================
   * ADMIN LOGIN PAGE REDIRECT
   * ========================================================================
   * 
   * If user is already logged in as admin and tries to access the login page,
   * redirect them to the admin dashboard to prevent unnecessary login attempts
   */
  if (pathname === '/admin/login') {
    // Check if admin token exists
    const adminToken = getTokenFromCookieEdge(request, 'adminToken')
    if (adminToken) {
      // Verify the token
      const decoded = await verifyAdminTokenEdge(adminToken)
      // If token is valid and user is admin, redirect to dashboard
      if (decoded && decoded.type === 'admin') {
        const url = request.nextUrl.clone()
        url.pathname = '/admin'
        return NextResponse.redirect(url)
      }
    }
  }

  /**
   * ========================================================================
   * USER ROUTE PROTECTION
   * ========================================================================
   * 
   * Handle protected routes that require user authentication
   * Examples: shopping cart, checkout, user profile
   */
  if (isProtectedRoute) {
    // Extract the user token from cookies
    // The token is stored in a cookie named 'token'
    const token = getTokenFromCookieEdge(request, 'token')
    
    // Verify the token if it exists
    // If token is null, decoded will be null
    const decoded = token ? await verifyTokenEdge(token) : null

    // If no token or token is invalid, redirect to login page
    // We also store the original pathname in the redirect URL so we can
    // redirect the user back after they log in
    if (!decoded || decoded.type !== 'user') {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      // Add the original pathname as a query parameter
      // Example: /login?redirect=/cart
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }

    // Token is valid and user is authenticated
    // Allow access to the requested route
    return NextResponse.next()
  }

  // Route doesn't require authentication
  // Allow access without checking tokens
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

