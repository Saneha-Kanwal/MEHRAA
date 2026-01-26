import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../../lib/auth'
import { validate, categorySchema } from '../../../../../lib/validation'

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
    const validation = validate(categorySchema, body)

    if (!validation.success) {
      return NextResponse.json(validation.error, { status: 400 })
    }

    const { name, description } = validation.data

    // Check if category exists
    const existing = await prisma.category.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json(
        {
          error: {
            message: 'Category not found',
            code: 'CATEGORY_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    // Check if name is being changed and if new name already exists
    if (name !== existing.name) {
      const nameExists = await prisma.category.findUnique({
        where: { name },
      })

      if (nameExists) {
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
    }

    const category = await prisma.category.update({
      where: { id: params.id },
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
      { status: 200 }
    )
  } catch (error) {
    console.error('Update category error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to update category',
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

    // Check if category has products
    const productCount = await prisma.product.count({
      where: {
        categoryId: params.id,
      },
    })

    if (productCount > 0) {
      return NextResponse.json(
        {
          error: {
            message: 'Cannot delete category with existing products',
            code: 'CATEGORY_HAS_PRODUCTS',
            details: {
              productCount,
            },
          },
        },
        { status: 400 }
      )
    }

    // Delete category
    await prisma.category.delete({
      where: { id: params.id },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Category deleted successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete category error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to delete category',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

