/**
 * ============================================================================
 * CART API ENDPOINT
 * ============================================================================
 * 
 * This API route handles shopping cart operations.
 * 
 * ENDPOINTS:
 * - GET /api/cart: Get user's shopping cart
 * - POST /api/cart: Add item to shopping cart
 * 
 * WHAT IT DOES:
 * 1. GET: Retrieves user's cart with all items, product details, and shipping charges
 * 2. POST: Adds a product variation to the cart (or updates quantity if already exists)
 * 
 * AUTHENTICATION:
 * - Both endpoints require user authentication (JWT token)
 * - GET returns empty cart if not authenticated (to avoid console errors)
 * - POST returns 401 if not authenticated
 * 
 * CART STRUCTURE:
 * - Each user has one cart
 * - Cart contains multiple cart items
 * - Each cart item references a product variation (size/color combination)
 * - Cart items include quantity and link to product details
 */

// Import NextResponse to create HTTP responses
import { NextResponse } from 'next/server'

// Import Prisma database client
import prisma from '../../../lib/db'

// Import authentication utilities
// getTokenFromCookie: Extracts JWT token from HTTP cookies
// verifyToken: Verifies and decodes JWT token
import { getTokenFromCookie, verifyToken } from '../../../lib/auth'

/**
 * GET Handler - Retrieve User's Shopping Cart
 * 
 * This endpoint retrieves the authenticated user's shopping cart.
 * 
 * WHAT IT RETURNS:
 * - Cart ID
 * - Array of cart items with product details
 * - Shipping charges
 * 
 * SECURITY:
 * - Returns empty cart if user is not authenticated (instead of 401)
 *   This prevents console errors in the frontend when checking cart status
 * 
 * @param {Request} request - The incoming HTTP request
 * @returns {Promise<NextResponse>} - Cart data or empty cart
 */
export async function GET(request) {
  try {
    /**
     * STEP 1: Extract Authentication Token
     * 
     * Get the JWT token from the request cookies
     * The token is stored in a cookie named 'token'
     */
    const token = getTokenFromCookie(request, 'token')
    
    /**
     * STEP 2: Handle Unauthenticated Requests
     * 
     * If no token is found, return an empty cart instead of 401 error
     * 
     * WHY EMPTY CART INSTEAD OF 401:
     * - Prevents console errors in frontend when checking cart status
     * - Allows unauthenticated users to browse without errors
     * - Frontend can check if cart.id is null to determine authentication status
     */
    if (!token) {
      return NextResponse.json(
        {
          success: true,
          cart: {
            id: null,      // null indicates no cart (user not authenticated)
            items: [],     // Empty items array
          },
        },
        { status: 200 } // HTTP 200 OK (not 401 to avoid console errors)
      )
    }

    /**
     * STEP 3: Verify Token
     * 
     * Decode and verify the JWT token
     * verifyToken returns the decoded token payload or null if invalid
     */
    const decoded = verifyToken(token)
    
    /**
     * STEP 4: Validate Token Type
     * 
     * Check if token is valid and belongs to a user (not admin)
     * If invalid or wrong type, return empty cart
     */
    if (!decoded || decoded.type !== 'user') {
      // Return empty cart (same as no token) to avoid console errors
      return NextResponse.json(
        {
          success: true,
          cart: {
            id: null,      // null indicates invalid token
            items: [],     // Empty items array
          },
        },
        { status: 200 } // HTTP 200 OK
      )
    }

    /**
     * STEP 5: Get or Create User's Cart
     * 
     * Try to find existing cart for the user
     * If cart doesn't exist, create a new one
     * 
     * We use findUnique to search by userId (which is unique)
     */
    let cart = await prisma.cart.findUnique({
      where: { userId: decoded.userId }, // Search by user ID
      include: {
        /**
         * Include cart items with full product details
         * 
         * We include:
         * - productVariation: Size, color, stock info
         * - product: Product details (title, price, images, category)
         * - images: Product images (only first image for listing)
         * - category: Category info (id, name)
         */
        items: {
          include: {
            productVariation: {
              include: {
                product: {
                  include: {
                    images: {
                      orderBy: {
                        displayOrder: 'asc', // Order by display order
                      },
                      take: 1, // Only get first image (for cart display)
                    },
                    category: {
                      select: {
                        id: true,   // Category ID
                        name: true, // Category name
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'asc', // Oldest items first (order added to cart)
          },
        },
      },
    })

    /**
     * STEP 6: Create Cart if It Doesn't Exist
     * 
     * If user doesn't have a cart yet, create one
     * This happens on first cart operation for a new user
     */
    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: decoded.userId, // Link cart to user
        },
        include: {
          // Include same structure as findUnique for consistency
          items: {
            include: {
              productVariation: {
                include: {
                  product: {
                    include: {
                      images: {
                        orderBy: {
                          displayOrder: 'asc',
                        },
                        take: 1,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      })
    }

    /**
     * STEP 7: Get Shipping Charges
     * 
     * Retrieve the most recent shipping charge configuration
     * Shipping charges can be updated by admin, so we get the latest one
     * 
     * findFirst with orderBy gets the most recent record
     */
    const shippingCharge = await prisma.shippingCharge.findFirst({
      orderBy: {
        createdAt: 'desc', // Most recent first
      },
    })

    /**
     * STEP 8: Format and Return Cart Data
     * 
     * Format the cart data for the frontend
     * We map cart items to include only necessary fields
     * and format prices to 2 decimal places
     */
    return NextResponse.json(
      {
        success: true,
        cart: {
          id: cart.id, // Cart unique ID
          /**
           * Map cart items to formatted structure
           * 
           * For each item, we include:
           * - Item ID and quantity
           * - Product variation details (size, color, stock)
           * - Product details (title, price, images, category)
           * - Formatted prices (2 decimal places)
           */
          items: cart.items.map((item) => ({
            id: item.id,                    // Cart item ID
            quantity: item.quantity,         // Quantity in cart
            productVariation: {
              id: item.productVariation.id,           // Variation ID
              size: item.productVariation.size,       // Size (S, M, L, XL)
              color: item.productVariation.color,     // Color name
              stockQuantity: item.productVariation.stockQuantity, // Available stock
              product: {
                id: item.productVariation.product.id,  // Product ID
                title: item.productVariation.product.title, // Product title
                price: item.productVariation.product.price.toFixed(2), // Regular price (formatted)
                salePrice: item.productVariation.product.salePrice
                  ? item.productVariation.product.salePrice.toFixed(2) // Sale price if available
                  : null,
                images: item.productVariation.product.images, // Product images
                category: item.productVariation.product.category ? {
                  id: item.productVariation.product.category.id,   // Category ID
                  name: item.productVariation.product.category.name, // Category name
                } : null, // Category or null if not set
              },
            },
          })),
          /**
           * Shipping Charges
           * 
           * Get shipping charge amount if configured
           * Default to 0 if no shipping charge is set
           * Format to 2 decimal places
           */
          shippingCharges: shippingCharge ? parseFloat(shippingCharge.amount.toFixed(2)) : 0,
        },
      },
      { status: 200 } // HTTP 200 OK
    )
  } catch (error) {
    console.error('Get cart error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to fetch cart',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

/**
 * POST Handler - Add Item to Shopping Cart
 * 
 * This endpoint adds a product variation to the user's shopping cart.
 * 
 * REQUEST BODY:
 * - productId: UUID of the product
 * - productVariationId: UUID of the product variation (size/color combination)
 * - quantity: Number of items to add (must be >= 1)
 * 
 * WHAT IT DOES:
 * 1. Validates authentication
 * 2. Validates input data
 * 3. Verifies product variation exists and belongs to product
 * 4. Checks stock availability
 * 5. Gets or creates user's cart
 * 6. Adds item to cart (or updates quantity if already exists)
 * 
 * BUSINESS LOGIC:
 * - If item already exists in cart, quantity is added (not replaced)
 * - Stock is checked before adding (prevents overselling)
 * - Cart is created automatically if user doesn't have one
 * 
 * @param {Request} request - The incoming HTTP request with cart item data
 * @returns {Promise<NextResponse>} - Success message or error
 */
export async function POST(request) {
  try {
    /**
     * STEP 1: Extract and Verify Authentication Token
     * 
     * Get JWT token from cookies and verify it
     * POST requires authentication (unlike GET which returns empty cart)
     */
    const token = getTokenFromCookie(request, 'token')
    
    // If no token, return 401 Unauthorized
    if (!token) {
      return NextResponse.json(
        {
          error: {
            message: 'Not authenticated',
            code: 'UNAUTHORIZED',
          },
        },
        { status: 401 } // HTTP 401 Unauthorized
      )
    }

    // Verify token and check it's a user token (not admin)
    const decoded = verifyToken(token)
    if (!decoded || decoded.type !== 'user') {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid token',
            code: 'UNAUTHORIZED',
          },
        },
        { status: 401 } // HTTP 401 Unauthorized
      )
    }

    /**
     * STEP 2: Parse and Extract Request Body
     * 
     * Extract product ID, variation ID, and quantity from request body
     * These are required fields for adding an item to cart
     */
    const body = await request.json()
    const { productId, productVariationId, quantity } = body

    /**
     * STEP 3: Validate Input Data
     * 
     * Check that all required fields are present and valid:
     * - productId: Must be provided (UUID string)
     * - productVariationId: Must be provided (UUID string)
     * - quantity: Must be a number >= 1
     * 
     * If validation fails, return detailed error messages
     */
    if (!productId || !productVariationId || !quantity || quantity < 1) {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
            details: {
              productId: productId ? null : 'Product ID is required',
              productVariationId: productVariationId ? null : 'Variation ID is required',
              quantity: quantity && quantity >= 1 ? null : 'Quantity must be at least 1',
            },
          },
        },
        { status: 400 } // HTTP 400 Bad Request
      )
    }

    /**
     * STEP 4: Verify Product Variation Exists
     * 
     * Check that the product variation exists and belongs to the specified product
     * This prevents adding invalid variations or mismatched product/variation combinations
     */
    const variation = await prisma.productVariation.findUnique({
      where: { id: productVariationId }, // Find variation by ID
      include: {
        product: true, // Include product to verify productId match
      },
    })

    /**
     * If variation doesn't exist or doesn't belong to the product, return 404
     * This ensures data integrity (variation must match product)
     */
    if (!variation || variation.productId !== productId) {
      return NextResponse.json(
        {
          error: {
            message: 'Product variation not found',
            code: 'VARIATION_NOT_FOUND',
          },
        },
        { status: 404 } // HTTP 404 Not Found
      )
    }

    /**
     * STEP 5: Check Stock Availability
     * 
     * Verify that there's enough stock to fulfill the requested quantity
     * This prevents overselling (selling more items than available)
     */
    if (variation.stockQuantity < quantity) {
      return NextResponse.json(
        {
          error: {
            message: 'Insufficient stock',
            code: 'INSUFFICIENT_STOCK',
            details: {
              available: variation.stockQuantity, // How many are available
              requested: quantity,                 // How many were requested
            },
          },
        },
        { status: 400 } // HTTP 400 Bad Request
      )
    }

    /**
     * STEP 6: Get or Create User's Cart
     * 
     * Find existing cart for the user, or create a new one if it doesn't exist
     * Every user needs a cart to store items
     */
    let cart = await prisma.cart.findUnique({
      where: { userId: decoded.userId }, // Search by user ID
    })

    // If cart doesn't exist, create a new one
    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: decoded.userId, // Link cart to user
        },
      })
    }

    /**
     * STEP 7: Check if Item Already Exists in Cart
     * 
     * Search for existing cart item with the same product variation
     * If item exists, we'll update the quantity instead of creating a duplicate
     */
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,                    // In this cart
        productVariationId: productVariationId, // With this variation
      },
    })

    /**
     * STEP 8: Add or Update Cart Item
     * 
     * If item already exists: Add to existing quantity
     * If item doesn't exist: Create new cart item
     */
    if (existingItem) {
      /**
       * Item Already in Cart - Update Quantity
       * 
       * Calculate new total quantity (existing + new)
       * Then check if new quantity exceeds available stock
       */
      const newQuantity = existingItem.quantity + quantity
      
      // Check if new total quantity exceeds available stock
      if (newQuantity > variation.stockQuantity) {
        return NextResponse.json(
          {
            error: {
              message: 'Insufficient stock',
              code: 'INSUFFICIENT_STOCK',
              details: {
                available: variation.stockQuantity, // Available stock
                requested: newQuantity,             // Total quantity after adding
              },
            },
          },
          { status: 400 } // HTTP 400 Bad Request
        )
      }

      /**
       * Update existing cart item with new quantity
       * 
       * We add to existing quantity, not replace it
       * Example: If cart has 2 items and user adds 3 more, total becomes 5
       */
      await prisma.cartItem.update({
        where: { id: existingItem.id }, // Update by item ID
        data: { quantity: newQuantity }, // Set new total quantity
      })
    } else {
      /**
       * Item Not in Cart - Create New Cart Item
       * 
       * Create a new cart item with the specified quantity
       * Link it to the cart, product, and product variation
       */
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,              // Link to cart
          productId: productId,         // Link to product
          productVariationId: productVariationId, // Link to variation
          quantity,                      // Quantity to add
        },
      })
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Item added to cart',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Add to cart error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Failed to add item to cart',
          code: 'SERVER_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

