import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyToken } from '../../../../../lib/auth'
import { validate, updateCartItemSchema } from '../../../../../lib/validation'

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

    const body = await request.json()
    const validation = validate(updateCartItemSchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { quantity } = validation.data

    // Get cart item and verify ownership
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: params.id },
      include: {
        cart: true,
        productVariation: true,
      },
    })

    if (!cartItem) {
      return NextResponse.json(
        {
          error: {
            message: 'Cart item not found',
            code: 'ITEM_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    // Verify cart belongs to user
    if (cartItem.cart.userId !== decoded.userId) {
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

    // Check stock availability
    if (cartItem.productVariation.stockQuantity < quantity) {
      return NextResponse.json(
        {
          error: {
            message: 'Insufficient stock',
            code: 'INSUFFICIENT_STOCK',
            details: {
              available: cartItem.productVariation.stockQuantity,
              requested: quantity,
            },
          },
        },
        { status: 400 }
      )
    }

    // Update cart item
    await prisma.cartItem.update({
      where: { id: params.id },
      data: { quantity },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Cart item updated',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update cart item error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to update cart item',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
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

    // Get cart item and verify ownership
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: params.id },
      include: {
        cart: true,
      },
    })

    if (!cartItem) {
      return NextResponse.json(
        {
          error: {
            message: 'Cart item not found',
            code: 'ITEM_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    // Verify cart belongs to user
    if (cartItem.cart.userId !== decoded.userId) {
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

    // Delete cart item
    await prisma.cartItem.delete({
      where: { id: params.id },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Cart item removed',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete cart item error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to remove cart item',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

