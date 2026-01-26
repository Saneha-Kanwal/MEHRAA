import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../lib/auth'
import { validate, categorySchema } from '../../../../lib/validation'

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

    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json(
      {
        success: true,
        categories: categories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          description: cat.description,
          productCount: cat._count.products,
        })),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get admin categories error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch categories',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

export async function POST(request) {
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
    const validation = validate(categorySchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { name, description } = validation.data

    // Check if category name already exists
    const existing = await prisma.category.findUnique({
      where: { name },
    })

    if (existing) {
      return NextResponse.json(
        {
          error: {
            message: 'Category name already exists',
            code: 'CATEGORY_EXISTS',
          },
        },
        { status: 409 }
      )
    }

    const category = await prisma.category.create({
      data: {
        name,
        description,
      },
    })

    return NextResponse.json(
      {
        success: true,
        category: {
          id: category.id,
          name: category.name,
          description: category.description,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create category error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to create category',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

