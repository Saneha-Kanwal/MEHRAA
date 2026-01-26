import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'
import { getTokenFromCookie, verifyToken } from '../../../../lib/auth'

// Force dynamic rendering - this route uses request headers for authentication
export const dynamic = 'force-dynamic'

export async function GET(request) {
  try {
    const token = getTokenFromCookie(request, 'token')
    
    if (!token) {
      // Return 200 with success:false instead of 401 to avoid console errors
      return NextResponse.json(
        {
          success: false,
          user: null,
        },
        { status: 200 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.type !== 'user') {
      // Return 200 with success:false instead of 401 to avoid console errors
      return NextResponse.json(
        {
          success: false,
          user: null,
        },
        { status: 200 }
      )
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        {
          error: {
            message: 'User not found',
            code: 'USER_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        user,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to get user information',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

