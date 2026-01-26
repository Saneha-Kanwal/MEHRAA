import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_ADMIN_SECRET = process.env.JWT_ADMIN_SECRET || 'your-admin-secret-key-change-in-production'
const JWT_EXPIRES_IN = '7d'

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

/**
 * Compare a password with a hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} True if password matches
 */
export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash)
}

/**
 * Generate JWT token for user
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @returns {string} JWT token
 */
export function generateToken(userId, email) {
  return jwt.sign(
    { userId, email, type: 'user' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

/**
 * Generate JWT token for admin
 * @param {string} adminId - Admin ID
 * @param {string} email - Admin email
 * @returns {string} JWT token
 */
export function generateAdminToken(adminId, email) {
  const token = jwt.sign(
    { adminId, email, type: 'admin' },
    JWT_ADMIN_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
  
  if (process.env.NODE_ENV === 'development') {
    console.log('✅ Admin token generated. Length:', token.length)
    console.log('   JWT_ADMIN_SECRET exists:', !!JWT_ADMIN_SECRET)
  }
  
  return token
}

/**
 * Verify JWT token for user
 * @param {string} token - JWT token
 * @returns {object|null} Decoded token payload or null if invalid
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

/**
 * Verify JWT token for admin
 * @param {string} token - JWT token
 * @returns {object|null} Decoded token payload or null if invalid
 */
export function verifyAdminToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_ADMIN_SECRET)
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Admin token verified successfully. Type:', decoded.type, 'Email:', decoded.email)
    }
    return decoded
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Admin token verification failed:', error.message)
      console.error('   Token preview:', token ? token.substring(0, 30) + '...' : 'null')
      console.error('   JWT_ADMIN_SECRET exists:', !!JWT_ADMIN_SECRET)
    }
    return null
  }
}

/**
 * Get token from request cookies
 * @param {Request} request - Next.js request object
 * @param {string} cookieName - Name of the cookie
 * @returns {string|null} Token or null
 */
export function getTokenFromCookie(request, cookieName = 'token') {
  const cookies = request.headers.get('cookie') || ''
  const tokenMatch = cookies.match(new RegExp(`(^| )${cookieName}=([^;]+)`))
  const token = tokenMatch ? tokenMatch[2] : null
  
  // Debug logging in development
  if (process.env.NODE_ENV === 'development' && !token && cookieName === 'adminToken') {
    console.log('No adminToken cookie found. Available cookies:', cookies ? 'Yes' : 'No')
  }
  
  return token
}

/**
 * Set token in response cookies
 * @param {Response} response - Next.js response object
 * @param {string} token - JWT token
 * @param {string} cookieName - Name of the cookie
 */
export function setTokenCookie(response, token, cookieName = 'token') {
  // Cookie options for Next.js
  // Important: Don't set domain in development to allow localhost with any port
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Only secure in production
    sameSite: 'lax', // Allow cookies on same-site requests
    maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    path: '/', // Available on all paths
  }
  
  // Set the cookie using Next.js cookies API
  response.cookies.set(cookieName, token, cookieOptions)
  
  // Verify it was set (for debugging)
  if (process.env.NODE_ENV === 'development') {
    const setCookie = response.cookies.get(cookieName)
    if (setCookie && setCookie.value) {
      console.log('✅ Cookie set successfully:', cookieName, 'Length:', setCookie.value.length)
    } else {
      console.error('❌ WARNING: Cookie was not set properly!', cookieName)
    }
  }
}

/**
 * Clear token from response cookies
 * @param {Response} response - Next.js response object
 * @param {string} cookieName - Name of the cookie
 */
export function clearTokenCookie(response, cookieName = 'token') {
  response.cookies.set(cookieName, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  })
}

