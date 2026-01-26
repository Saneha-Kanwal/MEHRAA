import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

// Force dynamic rendering - this route uses request.url for query parameters
export const dynamic = 'force-dynamic'

/**
 * GET /api/agent/size-charts
 * Get available size charts (for admin or reference)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const productType = searchParams.get('product_type')
    const brand = searchParams.get('brand')

    const where = {}
    if (productType) {
      where.product_type = productType
    }
    if (brand) {
      where.brand = brand
    }

    const sizeCharts = await prisma.sizeChart.findMany({
      where,
      orderBy: [
        { product_type: 'asc' },
        { size_label: 'asc' }
      ]
    })

    return NextResponse.json({
      success: true,
      size_charts: sizeCharts.map(chart => ({
        id: chart.id,
        product_type: chart.product_type,
        brand: chart.brand,
        size_label: chart.size_label,
        measurement_ranges: chart.measurement_ranges,
        is_default: chart.is_default
      }))
    })

  } catch (error) {
    console.error('Get size charts error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        user_message: 'Sorry — thoda masla aa gaya, please try again.',
        developer_log: {
          code: 'INTERNAL_ERROR',
          details: error.message
        }
      },
      { status: 500 }
    )
  }
}

