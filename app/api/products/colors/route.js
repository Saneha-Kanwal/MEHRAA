import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'

export async function GET() {
  try {
    // Get all unique colors from product variations that have stock
    const variations = await prisma.productVariation.findMany({
      where: {
        stockQuantity: {
          gt: 0,
        },
      },
      select: {
        color: true,
      },
      distinct: ['color'],
    })

    const colors = variations.map((v) => v.color).sort()

    return NextResponse.json(
      {
        success: true,
        colors,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get colors error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch colors',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

