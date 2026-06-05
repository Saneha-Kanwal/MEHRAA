import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { getTokenFromCookie, verifyAdminToken } from '../../../../../lib/auth'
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

export async function GET(request, { params }) {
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

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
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

    return NextResponse.json(
      {
        success: true,
        product: {
          id: product.id,
          title: product.title,
          description: product.description,
          categoryId: product.categoryId,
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
          })),
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get admin product error:', error)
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

    const formData = await request.formData()
    const title = formData.get('title')
    const description = formData.get('description') || ''
    const categoryId = formData.get('categoryId')
    const price = formData.get('price')
    const salePrice = formData.get('salePrice')
    const variationsJson = formData.get('variations')
    const existingImageIds = formData.getAll('existingImageIds')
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

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: true,
        variations: true,
      },
    })

    if (!existingProduct) {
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

    // Save new images
    const newImageUrls = []
    for (const file of imageFiles) {
      if (file && file.size > 0) {
        try {
          const url = await saveImage(file)
          newImageUrls.push(url)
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

    // Update product in transaction
    const product = await prisma.$transaction(async (tx) => {
      // Update product
      const updatedProduct = await tx.product.update({
        where: { id: params.id },
        data: {
          title,
          description,
          categoryId,
          price: parseFloat(price),
          salePrice: salePrice ? parseFloat(salePrice) : null,
        },
      })

      // Delete images not in existingImageIds
      const imagesToDelete = existingProduct.images.filter(
        (img) => !existingImageIds.includes(img.id)
      )
      for (const img of imagesToDelete) {
        // Delete file
        try {
          const rel = (img.url || '').replace(/^\//, '')
          const filepath = path.join(process.cwd(), 'public', rel)
          await fs.unlink(filepath).catch(() => {}) // Ignore errors if file doesn't exist
        } catch (e) {
          // Ignore file deletion errors
        }
      }

      await tx.productImage.deleteMany({
        where: {
          productId: params.id,
          id: {
            notIn: existingImageIds,
          },
        },
      })

      // Add new images
      const currentMaxOrder = existingProduct.images.length
      for (let i = 0; i < newImageUrls.length; i++) {
        await tx.productImage.create({
          data: {
            productId: params.id,
            url: newImageUrls[i],
            displayOrder: currentMaxOrder + i + 1,
          },
        })
      }

      // Delete old variations
      await tx.productVariation.deleteMany({
        where: {
          productId: params.id,
          id: {
            notIn: variations.filter((v) => v.id).map((v) => v.id),
          },
        },
      })

      // Update or create variations
      for (const variation of variations) {
        if (variation.id) {
          // Update existing variation
          await tx.productVariation.update({
            where: { id: variation.id },
            data: {
              size: variation.size,
              color: variation.color,
              stockQuantity: parseInt(variation.stockQuantity) || 0,
            },
          })
        } else {
          // Create new variation
          await tx.productVariation.create({
            data: {
              productId: params.id,
              size: variation.size,
              color: variation.color,
              stockQuantity: parseInt(variation.stockQuantity) || 0,
            },
          })
        }
      }

      return updatedProduct
    })

    return NextResponse.json(
      {
        success: true,
        product: {
          id: product.id,
          title: product.title,
        },
        message: 'Product updated successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update product error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to update product',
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

    // Check if product has orders
    const orderItems = await prisma.orderItem.findFirst({
      where: {
        productVariation: {
          productId: params.id,
        },
      },
    })

    if (orderItems) {
      return NextResponse.json(
        {
          error: {
            message: 'Cannot delete product with existing orders',
            code: 'PRODUCT_HAS_ORDERS',
          },
        },
        { status: 400 }
      )
    }

    // Get product images for deletion
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: true,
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

    // Delete product (cascade will delete variations and images)
    await prisma.product.delete({
      where: { id: params.id },
    })

    // Delete image files
    for (const img of product.images) {
      try {
        const rel = (img.url || '').replace(/^\//, '')
        const filepath = path.join(process.cwd(), 'public', rel)
        await fs.unlink(filepath).catch(() => {}) // Ignore errors if file doesn't exist
      } catch (e) {
        // Ignore file deletion errors
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Product deleted successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to delete product',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

