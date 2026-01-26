import prisma from '@/lib/db'
import { extractKeywords } from './nlp-parser'
import { getUniqueProductImage } from '../utils/product-images'

/**
 * Product search service with relevance scoring
 * Searches products based on filters and returns ranked results
 */

/**
 * Calculate text match score
 * @param {string} text - Text to search in (title, description)
 * @param {string[]} keywords - Search keywords
 * @returns {number} - Score between 0 and 1
 */
function calculateTextMatchScore(text, keywords) {
  if (!text || !keywords || keywords.length === 0) return 0

  const normalizedText = text.toLowerCase()
  let matchCount = 0

  for (const keyword of keywords) {
    if (normalizedText.includes(keyword.toLowerCase())) {
      matchCount++
    }
  }

  return Math.min(1, matchCount / keywords.length)
}

/**
 * Calculate tag match score
 * @param {string[]} productTags - Product tags (from description/category)
 * @param {string[]} searchTags - Search tags
 * @returns {number} - Score between 0 and 1
 */
function calculateTagScore(productTags, searchTags) {
  if (!searchTags || searchTags.length === 0) return 0.5 // Neutral score if no tags

  if (!productTags || productTags.length === 0) return 0

  const matchingTags = productTags.filter(tag => searchTags.includes(tag))
  return matchingTags.length / searchTags.length
}

/**
 * Calculate stock score
 * @param {Object[]} variations - Product variations
 * @returns {number} - Score between 0 and 1
 */
function calculateStockScore(variations) {
  if (!variations || variations.length === 0) return 0

  const totalStock = variations.reduce((sum, v) => sum + v.stockQuantity, 0)
  const maxStock = variations.length * 20 // Assume max 20 per variation

  return Math.min(1, totalStock / maxStock)
}

/**
 * Search products with filters and relevance scoring
 * @param {Object} filters - Search filters
 * @param {string} filters.color - Color filter
 * @param {Object} filters.price_range - Price range { min, max }
 * @param {string} filters.category - Category filter
 * @param {string} filters.product_type - Product type filter
 * @param {string[]} filters.tags - Style tags
 * @param {string} queryText - Original query text for keyword matching
 * @param {number} limit - Maximum number of results (default: 6)
 * @returns {Promise<Array>} - Array of products with relevance scores
 */
export async function searchProducts(filters, queryText = '', limit = 6) {
  const { color, price_range, category, product_type, tags, size, height, weight, body_shape } = filters
  const keywords = extractKeywords(queryText)

  // Build Prisma query
  const where = {
    variations: {
      some: {
        stockQuantity: {
          gt: 0
        }
      }
    }
  }

  // Category filter - prioritize tags (winter/summer) over category parameter
  if (tags && tags.length > 0) {
    // Check for winter/summer tags and filter by category
    if (tags.includes('winter')) {
      where.category = {
        name: {
          contains: 'Winter',
          mode: 'insensitive'
        }
      }
    } else if (tags.includes('summer')) {
      where.category = {
        name: {
          contains: 'Summer',
          mode: 'insensitive'
        }
      }
    }
  } else if (category) {
    where.category = {
      name: {
        contains: category,
        mode: 'insensitive'
      }
    }
  }

  // Price range filter
  if (price_range) {
    where.OR = [
      {
        price: {
          gte: price_range.min || 0,
          ...(price_range.max !== Infinity ? { lte: price_range.max } : {})
        }
      },
      {
        AND: [
          { salePrice: { not: null } },
          {
            salePrice: {
              gte: price_range.min || 0,
              ...(price_range.max !== Infinity ? { lte: price_range.max } : {})
            }
          }
        ]
      }
    ]
  }

  // Build variations filter for color and size
  const variationsWhere = {
    stockQuantity: {
      gt: 0
    }
  }

  // Color filter
  if (color) {
    variationsWhere.color = {
      contains: color,
      mode: 'insensitive'
    }
  }

  // Size filter
  if (size) {
    variationsWhere.size = size.toUpperCase()
  }

  // Apply variations filter
  if (color || size) {
    where.variations = {
      some: variationsWhere
    }
  }

  // Fetch products
  const products = await prisma.product.findMany({
    where,
    include: {
      category: true,
      images: {
        orderBy: { displayOrder: 'asc' },
        take: 1
      },
      variations: {
        where: variationsWhere
      }
    },
    take: 50 // Fetch more for scoring, then limit
  })

  // Calculate relevance scores and filter
  const productsWithScores = products
    .map(product => {
      // Text match score (title + description)
      const titleScore = calculateTextMatchScore(product.title, keywords)
      const descScore = calculateTextMatchScore(product.description || '', keywords)
      const textMatchScore = (titleScore * 0.7 + descScore * 0.3)

      // Tag score (from category and description)
      const productTags = []
      const categoryLower = product.category.name.toLowerCase()
      if (categoryLower.includes('summer')) productTags.push('summer')
      if (categoryLower.includes('winter')) productTags.push('winter')
      if (product.description) {
        const desc = product.description.toLowerCase()
        if (desc.includes('formal') || desc.includes('office')) productTags.push('formal')
        if (desc.includes('casual') || desc.includes('everyday')) productTags.push('casual')
        if (desc.includes('party') || desc.includes('evening') || desc.includes('concert')) productTags.push('party')
        if (desc.includes('dark') || desc.includes('black') || desc.includes('navy') || desc.includes('maroon')) productTags.push('dark')
      }
      // Check product colors for dark colors
      const productColors = product.variations.map(v => v.color.toLowerCase())
      const darkColors = ['black', 'navy', 'maroon', 'brown', 'dark blue', 'dark']
      if (productColors.some(color => darkColors.some(dark => color.includes(dark)))) {
        productTags.push('dark')
      }
      
      // Penalize products that don't match required tags (especially winter/summer)
      const tagScore = calculateTagScore(productTags, tags || [])
      
      // Strong penalty if winter tag requested but product is summer (or vice versa)
      if (tags && tags.length > 0) {
        if (tags.includes('winter') && productTags.includes('summer')) {
          return null // Exclude summer products when winter is requested
        }
        if (tags.includes('summer') && productTags.includes('winter')) {
          return null // Exclude winter products when summer is requested
        }
        // Boost score if dark color is requested and product has dark colors
        if (tags.includes('dark') && productTags.includes('dark')) {
          // Already included in tag score, but ensure it's not filtered out
        }
      }

      // Stock score
      const stockScore = calculateStockScore(product.variations)

      // Relevance score: weighted combination
      const relevanceScore = (textMatchScore * 0.6) + (tagScore * 0.3) + (stockScore * 0.1)

      // Filter by color if specified
      if (color && product.variations.length === 0) {
        return null // No matching color variations
      }

      // Filter by product type if specified (check title/description)
      if (product_type) {
        const productText = `${product.title} ${product.description || ''}`.toLowerCase()
        const typeMatch = productText.includes(product_type.toLowerCase()) || 
                         product.category.name.toLowerCase().includes(product_type.toLowerCase())
        if (!typeMatch) {
          return null
        }
      }

      // Filter by size if specified and product has matching size in stock
      if (size) {
        const hasSizeInStock = product.variations.some(v => 
          v.size.toUpperCase() === size.toUpperCase() && v.stockQuantity > 0
        )
        if (!hasSizeInStock) {
          return null
        }
      }

      // Filter by color if specified and product has matching color in stock
      if (color) {
        const hasColorInStock = product.variations.some(v => 
          v.color.toLowerCase().includes(color.toLowerCase()) && v.stockQuantity > 0
        )
        if (!hasColorInStock) {
          return null
        }
      }

      return {
        ...product,
        relevance_score: relevanceScore
      }
    })
    .filter(p => p !== null && p.relevance_score > 0) // Filter out nulls and zero scores
    .sort((a, b) => b.relevance_score - a.relevance_score) // Sort by relevance
    .slice(0, limit) // Limit results

  // Format products for response
  return productsWithScores.map(product => {
    // Get available sizes and stock
    const sizeOptions = [...new Set(product.variations.map(v => v.size))]
    const stock = {}
    product.variations.forEach(v => {
      if (!stock[v.size]) {
        stock[v.size] = 0
      }
      stock[v.size] += v.stockQuantity
    })

    // Get colors
    const colors = [...new Set(product.variations.map(v => v.color))]

    // Fix image URL - handle both relative and absolute paths
    // Limelight.pk style: Use product photography URLs (dresses only, no scenes)
    let imageUrl = '/placeholder-product.jpg'
    if (product.images && product.images.length > 0) {
      const imagePath = product.images[0].url
      // If it's already a full URL, use it; otherwise prepend /uploads/products/
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        imageUrl = imagePath
      } else if (imagePath.startsWith('/')) {
        imageUrl = imagePath
      } else {
        imageUrl = `/uploads/products/${imagePath}`
      }
    } else {
      // Fallback: Generate style-specific product photography URL
      const primaryColor = colors.length > 0 ? colors[0] : ''
      imageUrl = getUniqueProductImage(product.id, { 
        colorIndex: 0, 
        colorName: primaryColor,
        productTitle: product.title || '',
        categoryName: product.category?.name || '',
        styleName: product.category?.name || ''
      })
    }

    return {
      id: product.id,
      name: product.title,
      price: parseFloat(product.price),
      sale_price: product.salePrice ? parseFloat(product.salePrice) : null,
      colors,
      size_options: sizeOptions.sort(),
      stock,
      product_type: product_type || 'dress',
      relevance_score: Math.round(product.relevance_score * 100) / 100,
      image_url: imageUrl
    }
  })
}

