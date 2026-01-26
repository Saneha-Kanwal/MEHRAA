import { NextResponse } from 'next/server'
import prisma from '../../../lib/db'
import { getTokenFromCookie, verifyToken } from '../../../lib/auth'
import { validate, checkoutSchema } from '../../../lib/validation'
import { generateOrderNumber } from '../../../lib/utils'

export async function GET(request) {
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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const status = searchParams.get('status')

    const skip = (page - 1) * limit

    const where = {
      userId: decoded.userId,
    }

    if (status) {
      where.status = status
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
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
      status: order.status,
      totalAmount: order.totalAmount.toFixed(2),
      shippingCharges: order.shippingCharges.toFixed(2),
      createdAt: order.createdAt.toISOString(),
      itemCount: order.items.length,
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
    console.error('Get orders error:', error)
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

    const body = await request.json()
    const validation = validate(checkoutSchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { deliveryName, deliveryPhone, deliveryAddress } = validation.data

    // Get user's cart
    const cart = await prisma.cart.findUnique({
      where: { userId: decoded.userId },
      include: {
        items: {
          include: {
            productVariation: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    })

    if (!cart || !cart.items || cart.items.length === 0) {
      return NextResponse.json(
        {
          error: {
            message: 'Cart is empty',
            code: 'EMPTY_CART',
          },
        },
        { status: 400 }
      )
    }

    // Validate stock availability and calculate totals
    let subtotal = 0
    const stockErrors = []

    for (const item of cart.items) {
      if (item.productVariation.stockQuantity < item.quantity) {
        stockErrors.push({
          productId: item.productVariation.productId,
          variationId: item.productVariation.id,
          available: item.productVariation.stockQuantity,
          requested: item.quantity,
        })
      }

      const price = item.productVariation.product.salePrice || item.productVariation.product.price
      subtotal += parseFloat(price) * item.quantity
    }

    if (stockErrors.length > 0) {
      return NextResponse.json(
        {
          error: {
            message: 'Some items in cart are out of stock',
            code: 'INSUFFICIENT_STOCK',
            details: {
              items: stockErrors,
            },
          },
        },
        { status: 400 }
      )
    }

    // Get shipping charges
    const shippingCharge = await prisma.shippingCharge.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
    })

    const shippingCharges = shippingCharge ? parseFloat(shippingCharge.amount.toFixed(2)) : 0
    const totalAmount = subtotal + shippingCharges

    // Create order with atomic stock reduction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId: decoded.userId,
          orderNumber: generateOrderNumber(),
          status: 'PENDING',
          totalAmount,
          shippingCharges,
          deliveryName,
          deliveryPhone,
          deliveryAddress,
        },
      })

      // Create order items and reduce stock
      for (const item of cart.items) {
        // Create order item
        const price = item.productVariation.product.salePrice || item.productVariation.product.price
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productVariation.productId,
            productVariationId: item.productVariation.id,
            quantity: item.quantity,
            priceAtPurchase: parseFloat(price),
          },
        })

        // Reduce stock atomically
        await tx.productVariation.update({
          where: { id: item.productVariation.id },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        })
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      })

      // Update user profile with delivery information
      await tx.user.update({
        where: { id: decoded.userId },
        data: {
          name: deliveryName,
          phone: deliveryPhone,
          address: deliveryAddress,
        },
      })

      return newOrder
    })

    return NextResponse.json(
      {
        success: true,
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          totalAmount: order.totalAmount.toFixed(2),
          message: 'Order placed successfully',
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to place order',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

