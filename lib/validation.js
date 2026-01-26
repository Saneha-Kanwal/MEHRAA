/**
 * ============================================================================
 * VALIDATION SCHEMAS
 * ============================================================================
 * 
 * This file contains Zod validation schemas for all API endpoints.
 * 
 * WHAT IT DOES:
 * 1. Defines validation rules for user input
 * 2. Provides type-safe validation
 * 3. Returns detailed error messages
 * 4. Ensures data integrity before database operations
 * 
 * WHY ZOD:
 * - Type-safe validation
 * - Automatic TypeScript types
 * - Detailed error messages
 * - Composable schemas
 * 
 * USAGE:
 * - Import schemas in API routes
 * - Use validate() function to validate data
 * - Get structured error messages for frontend
 */

// Import Zod library for schema validation
import { z } from 'zod'

/**
 * User Registration Schema
 * 
 * Validates user registration data (sign up form)
 * 
 * VALIDATION RULES:
 * - email: Must be a valid email format
 * - password: Must be at least 8 characters (security requirement)
 * - name: Required, 1-100 characters
 * 
 * EXAMPLE VALID DATA:
 * {
 *   email: "user@example.com",
 *   password: "password123",
 *   name: "John Doe"
 * }
 * 
 * EXAMPLE INVALID DATA:
 * {
 *   email: "invalid-email",  // ❌ Not a valid email
 *   password: "123",          // ❌ Too short (min 8 chars)
 *   name: ""                 // ❌ Required field
 * }
 */
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'), // Must be valid email
  password: z.string().min(8, 'Password must be at least 8 characters'), // Min 8 chars for security
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'), // 1-100 chars
})

/**
 * User Login Schema
 * 
 * Validates user login data
 * 
 * VALIDATION RULES:
 * - email: Must be a valid email format
 * - password: Required (no minimum length for login, just must exist)
 * 
 * NOTE: We don't validate password length on login because:
 * - We only need to check if it's provided
 * - Password strength is checked during registration
 * - We don't want to reveal password requirements to potential attackers
 */
export const loginSchema = z.object({
  email: z.string().email('Invalid email format'), // Must be valid email
  password: z.string().min(1, 'Password is required'), // Must be provided (any length)
})

/**
 * Admin Login Schema
 * 
 * Validates admin login data
 * 
 * Same validation as user login, but used for admin authentication
 * Admin login uses a separate API endpoint and JWT secret
 */
export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email format'), // Must be valid email
  password: z.string().min(1, 'Password is required'), // Must be provided
})

/**
 * Product Creation Schema
 * 
 * Validates product data when creating a new product
 * 
 * VALIDATION RULES:
 * - title: Required, 1-200 characters
 * - description: Optional string
 * - categoryId: Must be a valid UUID
 * - price: Must be a positive number (≥ 0)
 * - salePrice: Optional, must be positive if provided
 * - variations: Array of product variations (size/color combinations)
 *   - At least one variation required
 *   - Each variation must have:
 *     - size: S, M, L, or XL
 *     - color: 1-50 characters
 *     - stockQuantity: Non-negative integer
 * 
 * EXAMPLE VALID DATA:
 * {
 *   title: "Summer Dress",
 *   description: "Beautiful summer dress",
 *   categoryId: "123e4567-e89b-12d3-a456-426614174000",
 *   price: 5000,
 *   salePrice: 3500,
 *   variations: [
 *     { size: "M", color: "Pink", stockQuantity: 10 },
 *     { size: "L", color: "Blue", stockQuantity: 5 }
 *   ]
 * }
 */
export const createProductSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().optional(), // Optional product description
  categoryId: z.string().uuid('Invalid category ID'), // Must be valid UUID format
  price: z.number().min(0, 'Price must be positive'), // Regular price (≥ 0)
  salePrice: z.number().min(0, 'Sale price must be positive').optional(), // Optional sale price
  variations: z.array(
    // Array of product variations (different sizes/colors)
    z.object({
      size: z.enum(['S', 'M', 'L', 'XL'], { errorMap: () => ({ message: 'Size must be S, M, L, or XL' }) }), // Only these sizes allowed
      color: z.string().min(1, 'Color is required').max(50, 'Color must be less than 50 characters'), // Color name
      stockQuantity: z.number().int().min(0, 'Stock quantity must be non-negative'), // Stock count (≥ 0, integer)
    })
  ).min(1, 'At least one variation is required'), // At least one variation required
})

/**
 * Product Update Schema
 * 
 * Validates product data when updating an existing product
 * 
 * Uses .partial() to make all fields optional
 * This allows partial updates (only update fields that are provided)
 * 
 * EXAMPLE:
 * - Can update only price: { price: 6000 }
 * - Can update only title: { title: "New Title" }
 * - Can update multiple fields: { title: "New Title", price: 6000 }
 */
export const updateProductSchema = createProductSchema.partial()

/**
 * Category Schema
 * 
 * Validates category data (product categories like "Summer Collection", "Winter Collection")
 * 
 * VALIDATION RULES:
 * - name: Required, 1-100 characters
 * - description: Optional, max 500 characters
 */
export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'), // Category name
  description: z.string().max(500, 'Description must be less than 500 characters').optional(), // Optional description
})

/**
 * Add to Cart Schema
 * 
 * Validates data when adding an item to shopping cart
 * 
 * VALIDATION RULES:
 * - productId: Must be valid UUID
 * - productVariationId: Must be valid UUID (specific size/color combination)
 * - quantity: Must be integer ≥ 1
 */
export const addToCartSchema = z.object({
  productId: z.string().uuid('Invalid product ID'), // Product UUID
  productVariationId: z.string().uuid('Invalid variation ID'), // Variation UUID (size/color combo)
  quantity: z.number().int().min(1, 'Quantity must be at least 1'), // Quantity (integer, ≥ 1)
})

/**
 * Update Cart Item Schema
 * 
 * Validates data when updating quantity of an item in cart
 * 
 * VALIDATION RULES:
 * - quantity: Must be integer ≥ 1
 */
export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1, 'Quantity must be at least 1'), // New quantity (integer, ≥ 1)
})

/**
 * Checkout Schema
 * 
 * Validates delivery information during checkout
 * 
 * VALIDATION RULES:
 * - deliveryName: Required, 1-100 characters
 * - deliveryPhone: Required, 1-20 characters
 * - deliveryAddress: Required, 1-500 characters
 * 
 * NOTE: These are delivery details, not user profile details
 * User can provide different delivery address than their profile address
 */
export const checkoutSchema = z.object({
  deliveryName: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'), // Recipient name
  deliveryPhone: z.string().min(1, 'Phone is required').max(20, 'Phone must be less than 20 characters'), // Contact phone
  deliveryAddress: z.string().min(1, 'Address is required').max(500, 'Address must be less than 500 characters'), // Delivery address
})

/**
 * Profile Update Schema
 * 
 * Validates user profile update data
 * 
 * All fields are optional (can update just one field or multiple)
 * 
 * VALIDATION RULES:
 * - name: Optional, 1-100 characters if provided
 * - phone: Optional, max 20 characters if provided
 * - address: Optional, max 500 characters if provided
 */
export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters').optional(), // Optional name update
  phone: z.string().max(20, 'Phone must be less than 20 characters').optional(), // Optional phone update
  address: z.string().max(500, 'Address must be less than 500 characters').optional(), // Optional address update
})

/**
 * Order Status Update Schema
 * 
 * Validates order status updates (admin only)
 * 
 * VALIDATION RULES:
 * - status: Must be one of: 'PENDING', 'CONFIRMED', 'DELIVERED'
 * 
 * ORDER STATUS FLOW:
 * - PENDING: Order placed, awaiting confirmation
 * - CONFIRMED: Order confirmed, being processed
 * - DELIVERED: Order delivered to customer
 */
export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'DELIVERED'], {
    errorMap: () => ({ message: 'Status must be PENDING, CONFIRMED, or DELIVERED' }), // Custom error message
  }),
})

/**
 * Shipping Charge Schema
 * 
 * Validates shipping charge configuration (admin only)
 * 
 * VALIDATION RULES:
 * - amount: Must be positive number (≥ 0)
 * 
 * NOTE: Shipping charge is a global setting that applies to all orders
 */
export const shippingChargeSchema = z.object({
  amount: z.number().min(0, 'Amount must be positive'), // Shipping charge amount (≥ 0)
})

/**
 * Validate Data Against Schema
 * 
 * This is a helper function that validates data against a Zod schema
 * and returns a structured result.
 * 
 * WHAT IT DOES:
 * 1. Attempts to parse/validate data against the schema
 * 2. Returns success with validated data if valid
 * 3. Returns error with detailed messages if invalid
 * 
 * RETURN FORMAT:
 * - Success: { success: true, data: validatedData }
 * - Error: { success: false, error: { message, details: [...] } }
 * 
 * EXAMPLE USAGE:
 * ```javascript
 * const result = validate(registerSchema, { email: "user@example.com", password: "123" })
 * if (!result.success) {
 *   console.log(result.error.details) // Array of validation errors
 * }
 * ```
 * 
 * @param {z.ZodSchema} schema - Zod validation schema
 * @param {any} data - Data to validate
 * @returns {object} Validation result with success flag and data/error
 */
export function validate(schema, data) {
  try {
    /**
     * Attempt to parse/validate the data
     * 
     * schema.parse() will:
     * - Validate all fields according to schema rules
     * - Transform data if needed (e.g., string to number)
     * - Throw ZodError if validation fails
     */
    const validated = schema.parse(data)
    
    /**
     * If validation succeeds, return success with validated data
     * 
     * The validated data may be transformed (e.g., strings converted to numbers)
     * This ensures type safety and data consistency
     */
    return { success: true, data: validated }
  } catch (error) {
    /**
     * If validation fails, catch the error
     * 
     * Check if it's a ZodError (validation error)
     * Other errors (like network errors) are not handled here
     */
    if (error instanceof z.ZodError) {
      /**
       * Format Zod validation errors into user-friendly format
       * 
       * ZodError contains an array of issues with:
       * - path: Field that failed validation (e.g., ["email"])
       * - message: Error message (e.g., "Invalid email format")
       * - code: Error code (e.g., "invalid_type")
       */
      return {
        success: false,
        error: {
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
      }
    }
    return {
      success: false,
      error: {
        message: 'Validation error',
        code: 'VALIDATION_ERROR',
      },
    }
  }
}

