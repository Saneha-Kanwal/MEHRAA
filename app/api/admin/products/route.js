import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../lib/auth'
import fs from 'fs/promises'
import path from 'path'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

async function saveImage(file) {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  // Validate file size
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds 5MB limit`)
  }

  // Validate file type
  const fileType = file.type
  if (!ALLOWED_TYPES.includes(fileType)) {
    throw new Error(`File type ${fileType} not allowed. Only JPG, PNG, and WebP are allowed.`)
  }

  // Generate unique filename
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  const ext = fileType.split('/')[1]
  const filename = `${timestamp}-${random}.${ext}`

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'products')
  await fs.mkdir(uploadsDir, { recursive: true })

  // Save file
  const filepath = path.join(uploadsDir, filename)
  await fs.writeFile(filepath, buffer)

  return `/uploads/products/${filename}`
}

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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const categoryId = searchParams.get('category')

    const skip = (page - 1) * limit

    const where = {}
    if (categoryId) {
      where.categoryId = categoryId
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.product.count({ where }),
    ])

    const formattedProducts = products.map((product) => ({
      id: product.id,
      title: product.title,
      category: product.category,
      price: product.price.toFixed(2),
      salePrice: product.salePrice ? product.salePrice.toFixed(2) : null,
      createdAt: product.createdAt.toISOString(),
    }))

    return NextResponse.json(
      {
        success: true,
        products: formattedProducts,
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
    console.error('Get admin products error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch products',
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

    const formData = await request.formData()
    const title = formData.get('title')
    const description = formData.get('description') || ''
    const categoryId = formData.get('categoryId')
    const price = formData.get('price')
    const salePrice = formData.get('salePrice')
    const variationsJson = formData.get('variations')
    const imageFiles = formData.getAll('images')

    // Validate required fields
    if (!title || !categoryId || !price) {
      return NextResponse.json(
        {
          error: {
            message: 'Title, category, and price are required',
            code: 'VALIDATION_ERROR',
          },
        },
        { status: 400 }
      )
    }

    // Validate images
    if (imageFiles.length > 3) {
      return NextResponse.json(
        {
          error: {
            message: 'Maximum 3 images allowed',
            code: 'VALIDATION_ERROR',
          },
        },
        { status: 400 }
      )
    }

    // Parse variations
    let variations = []
    try {
      variations = JSON.parse(variationsJson)
    } catch (e) {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid variations format',
            code: 'VALIDATION_ERROR',
          },
        },
        { status: 400 }
      )
    }

    if (!variations || variations.length === 0) {
      return NextResponse.json(
        {
          error: {
            message: 'At least one variation is required',
            code: 'VALIDATION_ERROR',
          },
        },
        { status: 400 }
      )
    }

    // Save images
    const imageUrls = []
    for (const file of imageFiles) {
      if (file && file.size > 0) {
        try {
          const url = await saveImage(file)
          imageUrls.push(url)
        } catch (error) {
          return NextResponse.json(
            {
              error: {
                message: error.message,
                code: 'IMAGE_UPLOAD_ERROR',
              },
            },
            { status: 400 }
          )
        }
      }
    }

    // Create product in transaction
    const product = await prisma.$transaction(async (tx) => {
      // Create product
      const newProduct = await tx.product.create({
        data: {
          title,
          description,
          categoryId,
          price: parseFloat(price),
          salePrice: salePrice ? parseFloat(salePrice) : null,
        },
      })

      // Create images
      for (let i = 0; i < imageUrls.length; i++) {
        await tx.productImage.create({
          data: {
            productId: newProduct.id,
            url: imageUrls[i],
            displayOrder: i + 1,
          },
        })
      }

      // Create variations
      for (const variation of variations) {
        await tx.productVariation.create({
          data: {
            productId: newProduct.id,
            size: variation.size,
            color: variation.color,
            stockQuantity: parseInt(variation.stockQuantity) || 0,
          },
        })
      }

      return newProduct
    })

    return NextResponse.json(
      {
        success: true,
        product: {
          id: product.id,
          title: product.title,
        },
        message: 'Product created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to create product',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}
