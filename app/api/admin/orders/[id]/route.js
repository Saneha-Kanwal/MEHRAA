import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../../lib/auth'

export async function GET(request, { params }) {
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

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            productVariation: {
              include: {
                product: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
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

    const formattedOrder = {
      id: order.id,
      orderNumber: order.orderNumber,
      user: order.user,
      status: order.status,
      totalAmount: order.totalAmount.toFixed(2),
      shippingCharges: order.shippingCharges.toFixed(2),
      deliveryName: order.deliveryName,
      deliveryPhone: order.deliveryPhone,
      deliveryAddress: order.deliveryAddress,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        product: {
          id: item.productVariation.product.id,
          title: item.productVariation.product.title,
        },
        variation: {
          size: item.productVariation.size,
          color: item.productVariation.color,
        },
        quantity: item.quantity,
        priceAtPurchase: item.priceAtPurchase.toFixed(2),
        subtotal: (item.priceAtPurchase * item.quantity).toFixed(2),
      })),
    }

    return NextResponse.json(
      {
        success: true,
        order: formattedOrder,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get admin order error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch order',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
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

    // Check if order exists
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

    // Delete order (cascade will delete all order items)
    await prisma.order.delete({
      where: { id: params.id },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Order deleted successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete order error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to delete order',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

