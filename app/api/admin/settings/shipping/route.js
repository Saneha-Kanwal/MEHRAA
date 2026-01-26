import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../../lib/auth'
import { validate, shippingChargeSchema } from '../../../../../lib/validation'

export async function PUT(request) {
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
    const validation = validate(shippingChargeSchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { amount } = validation.data

    // Deactivate all existing active shipping charges
    await prisma.shippingCharge.updateMany({
      where: {
        isActive: true,
      },
      data: {
        isActive: false,
      },
    })

    // Create new active shipping charge
    const shippingCharge = await prisma.shippingCharge.create({
      data: {
        amount: parseFloat(amount),
        isActive: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        settings: {
          shippingCharge: {
            id: shippingCharge.id,
            amount: shippingCharge.amount.toFixed(2),
            isActive: shippingCharge.isActive,
          },
        },
        message: 'Shipping charges updated',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update shipping charges error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to update shipping charges',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

