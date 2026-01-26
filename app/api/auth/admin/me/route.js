import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../../lib/auth'

// Force dynamic rendering - this route uses request headers for authentication
export const dynamic = 'force-dynamic'

export async function GET(request) {
  try {
    const token = getTokenFromCookie(request, 'adminToken')
    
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

    const decoded = verifyAdminToken(token)
    if (!decoded || decoded.type !== 'admin') {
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

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
      select: {
        id: true,
        email: true,
      },
    })

    if (!admin) {
      return NextResponse.json(
        {
          error: {
            message: 'Admin not found',
            code: 'ADMIN_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        admin,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get admin error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to get admin information',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

