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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')

    const skip = (page - 1) * limit

    const where = {}
    if (status) {
      where.status = status
    }
    if (userId) {
      where.userId = userId
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      user: order.user,
      status: order.status,
      totalAmount: order.totalAmount.toFixed(2),
      createdAt: order.createdAt.toISOString(),
    }))

    return NextResponse.json(
      {
        success: true,
        orders: formattedOrders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get admin orders error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch orders',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

