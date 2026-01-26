import { NextResponse } from 'next/server'
import { clearTokenCookie, getTokenFromCookie, verifyToken } from '../../../../lib/auth'

export async function POST(request) {
  try {
    const token = getTokenFromCookie(request, 'token')
    
    if (!token) {
      return NextResponse.json(
        {
          error: {
            message: 'Not authenticated',
            code: 'UNAUTHORIZED',
          },
        },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid token',
            code: 'UNAUTHORIZED',
          },
        },
        { status: 401 }
      )
    }

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        message: 'Logged out successfully',
      },
      { status: 200 }
    )

    // Clear token cookie
    clearTokenCookie(response, 'token')

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Logout failed',
          code: 'LOGOUT_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

