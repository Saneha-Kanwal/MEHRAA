import { NextResponse } from 'next/server'
import prisma from '../../../lib/db'
import { getTokenFromCookie, verifyToken } from '../../../lib/auth'
import { validate, updateProfileSchema } from '../../../lib/validation'

// Force dynamic rendering - this route uses request headers for authentication
export const dynamic = 'force-dynamic'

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

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        {
          error: {
            message: 'User not found',
            code: 'USER_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        user,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get profile error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch profile',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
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
    const validation = validate(updateProfileSchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { name, phone, address } = validation.data

    // Update user profile
    const user = await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        user,
        message: 'Profile updated successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update profile error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to update profile',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

