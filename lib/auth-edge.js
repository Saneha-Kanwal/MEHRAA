/**
 * Edge Runtime compatible JWT verification functions
 * These use 'jose' library which works in Edge Runtime
 */

import { jwtVerify } from 'jose'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_ADMIN_SECRET = process.env.JWT_ADMIN_SECRET || 'your-admin-secret-key-change-in-production'

// Convert secret string to Uint8Array for jose
function getSecretKey(secret) {
  return new TextEncoder().encode(secret)
}

/**
 * Verify JWT token for user (Edge Runtime compatible)
 * @param {string} token - JWT token
 * @returns {Promise<object|null>} Decoded token payload or null if invalid
 */
export async function verifyTokenEdge(token) {
  try {
    const secretKey = getSecretKey(JWT_SECRET)
    const { payload } = await jwtVerify(token, secretKey)
    return payload
  } catch (error) {
    return null
  }
}

/**
 * Verify JWT token for admin (Edge Runtime compatible)
 * @param {string} token - JWT token
 * @returns {Promise<object|null>} Decoded token payload or null if invalid
 */
export async function verifyAdminTokenEdge(token) {
  try {
    const secretKey = getSecretKey(JWT_ADMIN_SECRET)
    const { payload } = await jwtVerify(token, secretKey)
    
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Admin token verified successfully (Edge). Type:', payload.type, 'Email:', payload.email)
    }
    
    return payload
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Admin token verification failed (Edge):', error.message)
      console.error('   Token preview:', token ? token.substring(0, 30) + '...' : 'null')
    }
    return null
  }
}

/**
 * Get token from request cookies (Edge Runtime compatible)
 * @param {Request} request - Next.js request object
 * @param {string} cookieName - Name of the cookie
 * @returns {string|null} Token or null
 */
export function getTokenFromCookieEdge(request, cookieName = 'token') {
  const cookies = request.headers.get('cookie') || ''
  const tokenMatch = cookies.match(new RegExp(`(^| )${cookieName}=([^;]+)`))
  const token = tokenMatch ? tokenMatch[2] : null
  
  return token
}

