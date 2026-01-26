import { NextResponse } from 'next/server'
import prisma from '../../../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../../../lib/auth'
import { validate, updateOrderStatusSchema } from '../../../../../../lib/validation'

export async function PUT(request, { params }) {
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

    const body = await request.json()
    const validation = validate(updateOrderStatusSchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { status: newStatus } = validation.data

    // Get current order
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

    // Validate status transition
    const validTransitions = {
      PENDING: ['CONFIRMED'],
      CONFIRMED: ['DELIVERED'],
      DELIVERED: [], // Final state
    }

    if (!validTransitions[order.status]?.includes(newStatus)) {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid status transition',
            code: 'INVALID_STATUS_TRANSITION',
            details: {
              currentStatus: order.status,
              requestedStatus: newStatus,
              validTransitions: validTransitions[order.status] || [],
            },
          },
        },
        { status: 400 }
      )
    }

    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: newStatus,
      },
    })

    return NextResponse.json(
      {
        success: true,
        order: {
          id: updatedOrder.id,
          status: updatedOrder.status,
        },
        message: 'Order status updated',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update order status error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to update order status',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

