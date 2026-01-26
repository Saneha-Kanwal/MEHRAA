import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyToken } from '../../../../../lib/auth'

export async function PUT(request, { params }) {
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
    if (!decoded || decoded.type !== 'user') {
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

    // Get order and verify ownership
    const order = await prisma.order.findUnique({
      where: { id: params.id },
    })

    if (!order) {
      return NextResponse.json(
        {
          error: {
            message: 'Order not found',
            code: 'ORDER_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    // Verify order belongs to user
    if (order.userId !== decoded.userId) {
      return NextResponse.json(
        {
          error: {
            message: 'Unauthorized',
            code: 'UNAUTHORIZED',
          },
        },
        { status: 403 }
      )
    }

    // Only allow confirmation if order is CONFIRMED
    if (order.status !== 'CONFIRMED') {
      return NextResponse.json(
        {
          error: {
            message: 'Order status cannot be changed',
            code: 'INVALID_STATUS',
            details: {
              currentStatus: order.status,
              requiredStatus: 'CONFIRMED',
            },
          },
        },
        { status: 400 }
      )
    }

    // Update order status to DELIVERED
    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: 'DELIVERED',
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Delivery confirmed',
        order: {
          id: updatedOrder.id,
          status: updatedOrder.status,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Confirm delivery error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to confirm delivery',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

