import ProductDetails from '../../../../components/products/ProductDetails'
import ProductCard from '../../../../components/products/ProductCard'
import { notFound } from 'next/navigation'
import prisma from '../../../../lib/db'

export async function generateMetadata({ params }) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      select: {
        title: true,
        description: true,
      },
    })
    
    if (!product) {
      return {
        title: 'Product Not Found - Elegance Boutique',
      }
    }
    
    return {
      title: `${product.title} - Elegance Boutique`,
      description: product.description || `Shop ${product.title} at Elegance Boutique`,
    }
  } catch (error) {
    return {
      title: 'Product - Elegance Boutique',
    }
  }
}

async function getProduct(id) {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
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
      return null
    }

    const hasStock = product.variations.some((v) => v.stockQuantity > 0)

    return {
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
  } catch (error) {
    console.error('Get product error:', error)
    return null
  }
}

async function getRelatedProducts(categoryId, excludeId) {
  try {
    if (!categoryId) return []
    
    const products = await prisma.product.findMany({
      where: {
        categoryId: categoryId,
        id: { not: excludeId },
        variations: {
          some: {
            stockQuantity: {
              gt: 0,
            },
          },
        },
      },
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
          take: 1,
        },
        variations: {
          select: {
            id: true,
            size: true,
            color: true,
            stockQuantity: true,
          },
        },
      },
      take: 4,
      orderBy: {
        createdAt: 'desc',
      },
    })

    return products.map((product) => {
      const hasStock = product.variations.some((v) => v.stockQuantity > 0)
      return {
        id: product.id,
        title: product.title,
        description: product.description,
        category: product.category,
        price: product.price.toFixed(2),
        salePrice: product.salePrice ? product.salePrice.toFixed(2) : null,
        images: product.images,
        variations: product.variations,
        inStock: hasStock,
      }
    })
  } catch (error) {
    console.error('Get related products error:', error)
    return []
  }
}

export default async function ProductDetailPage({ params }) {
  const product = await getProduct(params.id)
  
  if (!product) {
    notFound()
  }

  const relatedProducts = await getRelatedProducts(product.category?.id, product.id)

  return (
    <section className="product-detail-page-section">
      <div className="container">
        <ProductDetails product={product} />
        {relatedProducts.length > 0 && (
          <div className="related-products-section">
            <div className="related-products-header">
              <h2 className="related-products-title">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 7h-4M4 7h4m0 0v10m0-10a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z"></path>
                </svg>
                <span>Related Products</span>
              </h2>
              <p className="related-products-subtitle">You might also like these products</p>
            </div>
            <div className="related-products-grid">
              {relatedProducts.map((relatedProduct) => (
                <div key={relatedProduct.id} className="related-product-item">
                  <ProductCard product={relatedProduct} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

