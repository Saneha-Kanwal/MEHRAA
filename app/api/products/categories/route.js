import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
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
        })),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get categories error:', error)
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

