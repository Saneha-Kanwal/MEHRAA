import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'

export async function GET(request, { params }) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        images: {
          orderBy: {
            displayOrder: 'asc',
          },
        },
        variations: {
          orderBy: [
            { size: 'asc' },
            { color: 'asc' },
          ],
        },
      },
    })

    if (!product) {
      return NextResponse.json(
        {
          error: {
            message: 'Product not found',
            code: 'PRODUCT_NOT_FOUND',
          },
        },
        { status: 404 }
      )
    }

    const hasStock = product.variations.some((v) => v.stockQuantity > 0)

    const formattedProduct = {
      id: product.id,
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price.toFixed(2),
      salePrice: product.salePrice ? product.salePrice.toFixed(2) : null,
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        displayOrder: img.displayOrder,
      })),
      variations: product.variations.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        stockQuantity: v.stockQuantity,
        available: v.stockQuantity > 0,
      })),
      inStock: hasStock,
    }

    return NextResponse.json(
      {
        success: true,
        product: formattedProduct,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get product error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch product',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

