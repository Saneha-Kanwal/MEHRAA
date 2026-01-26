import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'
import { getTokenFromCookie, verifyToken } from '../../../../lib/auth'

export async function GET(request, { params }) {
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

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            productVariation: {
              include: {
                product: {
                  select: {
                    id: true,
                    title: true,
                    images: {
                      orderBy: {
                        displayOrder: 'asc',
                      },
                      take: 1,
                    },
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

    const formattedOrder = {
      id: order.id,
      orderNumber: order.orderNumber,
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
          image: item.productVariation.product.images[0]?.url || null,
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
    console.error('Get order error:', error)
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

