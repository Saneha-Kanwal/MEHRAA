import ProductGrid from '../../../components/products/ProductGrid'
import ProductFilters from '../../../components/products/ProductFilters'
import prisma from '../../../lib/db'
import { resolveCategoryIdForFilter } from '../../../lib/products/resolveCategoryIdForFilter'

// Force dynamic rendering - this page uses searchParams for filtering
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Products - Elegance Boutique',
  description: 'Browse our collection of women\'s clothing',
}

async function getProducts(searchParams) {
  try {
    const categoryId = searchParams?.category
    const color = searchParams?.color
    const search = searchParams?.search
    // Products page: Show ALL products on single page (no pagination)
    const limit = 10000 // Very large limit to get all products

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

    if (categoryId) {
      const resolved = await resolveCategoryIdForFilter(categoryId)
      if (resolved) {
        where.categoryId = resolved
      }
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

    if (search && search.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } },
      ]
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
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.product.count({ where }),
    ])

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
      pagination: null, // No pagination on products page
    }
  } catch (error) {
    console.error('Get products error:', error)
    return { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }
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

export default async function ProductsPage({ searchParams }) {
  const [productsData, categories, colors] = await Promise.all([
    getProducts(searchParams || {}),
    getCategories(),
    getColors(),
  ])

  return (
    <section className="section products-section" style={{ paddingTop: '2rem' }}>
      <div className="container-fluid px-0">
        <div className="section-title text-start mb-5">
          <h1 className="mb-2">Our Products</h1>
          <p className="mb-0">Discover our complete collection of elegant fashion pieces</p>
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
  )
}

