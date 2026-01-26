/**
 * ============================================================================
 * PRODUCTS API ENDPOINT
 * ============================================================================
 * 
 * This API route handles fetching products from the database.
 * 
 * ENDPOINT: GET /api/products
 * 
 * WHAT IT DOES:
 * 1. Accepts query parameters for filtering (category, color, page, limit)
 * 2. Builds a database query with filters
 * 3. Fetches products with pagination
 * 4. Only shows products that have stock available
 * 5. Returns formatted product data with pagination info
 * 
 * QUERY PARAMETERS:
 * - category: Filter by category ID (optional)
 * - color: Filter by color name (optional)
 * - page: Page number for pagination (default: 1)
 * - limit: Number of products per page (default: 20, max: 100)
 * 
 * EXAMPLE REQUEST:
 * GET /api/products?category=123&color=pink&page=1&limit=20
 */

// Import NextResponse to create HTTP responses
import { NextResponse } from 'next/server'

// Import Prisma database client to interact with the database
import prisma from '../../../lib/db'

// Force dynamic rendering - this route uses request.url for query parameters
export const dynamic = 'force-dynamic'

/**
 * GET Handler for Products
 * 
 * This function is called when a GET request is made to /api/products
 * 
 * @param {Request} request - The incoming HTTP request object
 * @returns {Promise<NextResponse>} - HTTP response with products array and pagination info
 */
export async function GET(request) {
  try {
    /**
     * STEP 1: Parse Query Parameters
     * 
     * Extract query parameters from the request URL
     * Query parameters are the part after the "?" in the URL
     * Example: /api/products?category=123&color=pink&page=2
     */
    const { searchParams } = new URL(request.url)
    
    /**
     * Extract individual query parameters
     * 
     * categoryId: Filter products by category (optional)
     *   Example: ?category=61932c48-18d8-4832-ab9f-33e4a52f41be
     * 
     * color: Filter products by color (optional)
     *   Example: ?color=pink
     * 
     * page: Page number for pagination (default: 1)
     *   Example: ?page=2
     *   We use parseInt to convert the string to a number
     *   If page is not provided, default to 1
     * 
     * limit: Number of products per page (default: 20, max: 100)
     *   Example: ?limit=50
     *   We use Math.min to ensure limit never exceeds 100 (prevents performance issues)
     *   This prevents users from requesting too many products at once
     */
    const categoryId = searchParams.get('category')
    const color = searchParams.get('color')
    const page = parseInt(searchParams.get('page') || '1') // Default to page 1 if not provided
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100) // Default 20, max 100

    /**
     * Calculate how many products to skip for pagination
     * 
     * Example:
     * - Page 1, limit 20: skip = 0 (show first 20 products)
     * - Page 2, limit 20: skip = 20 (skip first 20, show next 20)
     * - Page 3, limit 20: skip = 40 (skip first 40, show next 20)
     * 
     * Formula: skip = (page - 1) * limit
     */
    const skip = (page - 1) * limit

    /**
     * STEP 2: Build Database Query Filter (Where Clause)
     * 
     * We build a "where" object that Prisma will use to filter products
     * 
     * IMPORTANT: We only show products that have at least one variation with stock > 0
     * This ensures users don't see products that are completely out of stock
     * 
     * The "variations.some" condition means:
     * "Find products where at least one variation has stockQuantity greater than 0"
     */
    const where = {
      variations: {
        some: {
          stockQuantity: {
            gt: 0, // Greater than 0 (gt = greater than)
          },
        },
      },
    }

    /**
     * STEP 3: Apply Category Filter (if provided)
     * 
     * If the user specified a category in the query parameters,
     * add it to the where clause to filter products by category
     * 
     * Example: If categoryId = "123", only products with categoryId = "123" will be returned
     */
    if (categoryId) {
      where.categoryId = categoryId
    }

    /**
     * STEP 4: Apply Color Filter (if provided)
     * 
     * If the user specified a color in the query parameters,
     * filter products to only show those with that color AND stock available
     * 
     * We combine the color filter with the stock check:
     * "Find products where at least one variation has this color AND stock > 0"
     * 
     * Example: If color = "pink", only products with pink variations in stock will be returned
     */
    if (color) {
      where.variations = {
        some: {
          color: color, // Match the specified color
          stockQuantity: {
            gt: 0, // And ensure it has stock
          },
        },
      }
    }

    /**
     * STEP 5: Fetch Products from Database
     * 
     * We use Promise.all to fetch products and total count simultaneously
     * This is more efficient than fetching them one after another
     * 
     * Promise.all runs both database queries in parallel and waits for both to complete
     */
    const [products, total] = await Promise.all([
      /**
       * Query 1: Fetch Products with Related Data
       * 
       * prisma.product.findMany() retrieves multiple products from the database
       * 
       * where: The filter conditions we built above
       *   - Only products with stock
       *   - Optional: filtered by category
       *   - Optional: filtered by color
       * 
       * include: Include related data (category, images, variations)
       *   This is like a SQL JOIN - we get related data in one query
       * 
       * skip: How many products to skip (for pagination)
       * take: How many products to return (page size)
       * 
       * orderBy: Sort products by creation date (newest first)
       */
      prisma.product.findMany({
        where, // Apply the filters we built
        include: {
          /**
           * Include category information
           * We only select id and name to reduce data transfer
           * (we don't need description, createdAt, etc. for the product list)
           */
          category: {
            select: {
              id: true,   // Category ID
              name: true, // Category name (e.g., "Summer Collection")
            },
          },
          /**
           * Include product images
           * We order by displayOrder to get images in the correct order
           * We only take the first image (take: 1) for the product listing
           * This reduces data transfer and improves performance
           */
          images: {
            orderBy: {
              displayOrder: 'asc', // Ascending order (1, 2, 3...)
            },
            take: 1, // Only get first image for listing (to save bandwidth)
          },
          /**
           * Include product variations (sizes and colors)
           * We only select the fields we need:
           * - id: Variation ID (needed for adding to cart)
           * - size: Size (S, M, L, XL)
           * - color: Color name (pink, blue, etc.)
           * - stockQuantity: How many items are in stock
           */
          variations: {
            select: {
              id: true,           // Variation ID
              size: true,          // Size (S, M, L, XL)
              color: true,        // Color name
              stockQuantity: true, // Stock quantity
            },
          },
        },
        skip,   // Skip products for pagination (e.g., skip 20 for page 2)
        take: limit, // Take only the specified number of products
        orderBy: {
          createdAt: 'desc', // Newest products first
        },
      }),
      /**
       * Query 2: Count Total Products (for pagination)
       * 
       * We count the total number of products that match our filters
       * This is needed to calculate total pages for pagination
       * 
       * Example: If total = 100 and limit = 20, then totalPages = 5
       */
      prisma.product.count({ where }),
    ])

    /**
     * STEP 6: Format Products for Response
     * 
     * We format the products to ensure consistent data structure
     * and calculate additional fields like inStock status
     * 
     * We use Array.map() to transform each product
     */
    const formattedProducts = products.map((product) => {
      /**
       * Check if product has any variations in stock
       * 
       * We use Array.some() to check if at least one variation has stock > 0
       * This is a safety check (we already filtered in the query, but this is extra validation)
       */
      const hasStock = product.variations.some((v) => v.stockQuantity > 0)
      
      /**
       * Determine the display price
       * 
       * If the product has a salePrice, show that (it's the discounted price)
       * Otherwise, show the regular price
       * 
       * Example:
       * - price: 5000, salePrice: 3500 → displayPrice = 3500
       * - price: 5000, salePrice: null → displayPrice = 5000
       */
      const displayPrice = product.salePrice || product.price

      /**
       * Return formatted product object
       * 
       * We format the data to ensure consistency:
       * - Prices are formatted to 2 decimal places (e.g., "5000.00")
       * - We include all necessary fields for the frontend
       * - We add computed fields like inStock
       */
      return {
        id: product.id,                    // Product unique ID
        title: product.title,              // Product title/name
        description: product.description,  // Product description
        category: product.category,        // Category object (id, name)
        price: product.price.toFixed(2),  // Regular price (formatted to 2 decimals)
        salePrice: product.salePrice ? product.salePrice.toFixed(2) : null, // Sale price or null
        images: product.images,            // Array of product images
        variations: product.variations,    // Array of size/color variations
        inStock: hasStock,                 // Boolean: true if product has stock
      }
    })

    /**
     * STEP 7: Return Success Response
     * 
     * Return the formatted products along with pagination information
     * 
     * The response includes:
     * - success: true (indicates successful operation)
     * - products: Array of formatted products
     * - pagination: Object with pagination metadata
     */
    return NextResponse.json(
      {
        success: true, // Operation was successful
        products: formattedProducts, // Array of products
        pagination: {
          page,        // Current page number
          limit,       // Products per page
          total,       // Total number of products (matching filters)
          totalPages: Math.ceil(total / limit), // Total number of pages
          // Example: If total = 100 and limit = 20, totalPages = 5
        },
      },
      { status: 200 } // HTTP 200 OK
    )
  } catch (error) {
    /**
     * ERROR HANDLING
     * 
     * If any error occurs during the database query or processing,
     * catch it here and return a generic error response
     * 
     * We log the error for debugging but don't expose internal details
     */
    console.error('Get products error:', error)
    
    /**
     * Return generic error response
     * We don't expose database errors to prevent information leakage
     */
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch products', // User-friendly error message
          code: 'SERVER_ERROR',                // Error code for programmatic handling
        },
      },
      { status: 500 } // HTTP 500 Internal Server Error
    )
  }
}

