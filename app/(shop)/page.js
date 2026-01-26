import ProductGrid from '../../components/products/ProductGrid'
import ProductFilters from '../../components/products/ProductFilters'
import HeroSlider from '../../components/ui/HeroSlider'
import prisma from '../../lib/db'

// Force dynamic rendering to ensure products are fetched on each request
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Home - Elegance Boutique',
  description: 'Shop the latest women\'s fashion in Pakistan',
}

async function getProducts(searchParams) {
  try {
    const categoryId = searchParams?.category
    const color = searchParams?.color
    const page = parseInt(searchParams?.page || '1')
    const limit = 20

    const skip = (page - 1) * limit

    // Build where clause - ensure variations with stock exist
    const where = {
      variations: {
        some: {
          stockQuantity: {
            gt: 0,
          },
        },
      },
    }

    // Apply category filter
    if (categoryId) {
      where.categoryId = categoryId
    }

    // Apply color filter - combine with stock quantity check
    if (color) {
      where.variations = {
        some: {
          color: color,
          stockQuantity: {
            gt: 0,
          },
        },
      }
    }

    // Get products with pagination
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
          images: {
            orderBy: {
              displayOrder: 'asc',
            },
            take: 1, // Only get first image for listing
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
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.product.count({ where }),
    ])

    // Format products
    const formattedProducts = products.map((product) => {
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

    return {
      products: formattedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  } catch (error) {
    console.error('Get products error:', error)
    // Return empty array on error but log the error for debugging
    return { 
      products: [], 
      pagination: { 
        page: 1, 
        limit: 20, 
        total: 0, 
        totalPages: 0 
      } 
    }
  }
}

async function getCategories() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        name: 'asc',
      },
    })

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description,
    }))
  } catch (error) {
    console.error('Get categories error:', error)
    return []
  }
}

async function getColors() {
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

    return variations.map((v) => v.color).sort()
  } catch (error) {
    console.error('Get colors error:', error)
    return []
  }
}

export default async function HomePage({ searchParams }) {
  const [productsData, categories, colors] = await Promise.all([
    getProducts(searchParams || {}),
    getCategories(),
    getColors(),
  ])

  return (
    <>
      {/* Hero Slider */}
      <section style={{ marginTop: '-1px' }}>
        <HeroSlider />
      </section>

      {/* Products Section */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <h2>Featured Products</h2>
            <p>Discover our handpicked collection of elegant fashion pieces</p>
          </div>
          
          <div className="products-layout">
            <div className="products-filters-bar mb-4">
              <ProductFilters 
                categories={categories} 
                colors={colors}
                selectedCategory={searchParams?.category}
                selectedColor={searchParams?.color}
              />
            </div>
            <div className="products-grid-section">
              <ProductGrid 
                products={productsData.products || []} 
                pagination={productsData.pagination}
              />
            </div>
          </div>
        </div>
      </section>

    </>
  )
}

