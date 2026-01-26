import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../lib/auth'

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

    // Get active shipping charge
    const shippingCharge = await prisma.shippingCharge.findFirst({
      where: {
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(
      {
        success: true,
        settings: {
          shippingCharge: shippingCharge
            ? {
                id: shippingCharge.id,
                amount: shippingCharge.amount.toFixed(2),
                isActive: shippingCharge.isActive,
                createdAt: shippingCharge.createdAt.toISOString(),
              }
            : null,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get admin settings error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch settings',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

