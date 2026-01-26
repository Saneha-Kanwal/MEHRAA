/**
 * ============================================================================
 * UTILITY FUNCTIONS
 * ============================================================================
 * 
 * This file contains helper functions used throughout the application.
 * These are pure functions (no side effects) that perform common operations.
 */

/**
 * Format Currency Amount in PKR (Pakistani Rupees)
 * 
 * This function formats a number as Pakistani Rupee currency.
 * It adds thousand separators (commas) and ensures 2 decimal places.
 * 
 * EXAMPLES:
 * - formatCurrency(5000) → "PKR 5,000.00"
 * - formatCurrency(1234.5) → "PKR 1,234.50"
 * - formatCurrency("10000") → "PKR 10,000.00"
 * - formatCurrency("invalid") → "PKR 0.00"
 * 
 * @param {number|string} amount - The amount to format (can be number or string)
 * @returns {string} Formatted currency string with "PKR" prefix
 */
export function formatCurrency(amount) {
  /**
   * STEP 1: Convert to Number
   * 
   * If amount is a string (e.g., "5000"), convert it to a number
   * If amount is already a number, use it as-is
   * 
   * parseFloat() converts strings like "5000" or "5000.50" to numbers
   */
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  
  /**
   * STEP 2: Validate Number
   * 
   * Check if the number is valid (not NaN - Not a Number)
   * If invalid (e.g., "abc" or null), return default value
   * 
   * isNaN() returns true if the value is NaN (Not a Number)
   */
  if (isNaN(num)) return 'PKR 0.00'
  
  /**
   * STEP 3: Format Number
   * 
   * Format the number with:
   * 1. toFixed(2): Ensures 2 decimal places (e.g., 5000 → "5000.00")
   * 2. replace(/\B(?=(\d{3})+(?!\d))/g, ','): Adds thousand separators
   * 
   * The regex pattern:
   * - \B: Non-word boundary (position between digits)
   * - (?=(\d{3})+(?!\d)): Lookahead for groups of 3 digits
   * - g: Global flag (replace all matches)
   * 
   * Example: "5000.00" → "5,000.00"
   */
  return `PKR ${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
}

/**
 * Generate Order Number
 * 
 * This function generates a unique order number in the format:
 * ORD-YYYYMMDD-XXXXX
 * 
 * FORMAT BREAKDOWN:
 * - ORD: Prefix indicating it's an order
 * - YYYYMMDD: Date in format YearMonthDay (e.g., 20241204 for Dec 4, 2024)
 * - XXXXX: 5-digit random number (00000-99999)
 * 
 * EXAMPLES:
 * - ORD-20241204-12345
 * - ORD-20250115-98765
 * 
 * WHY THIS FORMAT:
 * - Easy to read and identify
 * - Date helps track when order was placed
 * - Random number ensures uniqueness even on same day
 * - Sortable by date (lexicographically)
 * 
 * @returns {string} Unique order number in format ORD-YYYYMMDD-XXXXX
 */
export function generateOrderNumber() {
  /**
   * STEP 1: Get Current Date
   * 
   * Create a new Date object representing the current date and time
   * Example: new Date() → 2024-12-04T10:30:00.000Z
   */
  const date = new Date()
  
  /**
   * STEP 2: Extract Year
   * 
   * getFullYear() returns the 4-digit year
   * Example: 2024
   */
  const year = date.getFullYear()
  
  /**
   * STEP 3: Extract Month
   * 
   * getMonth() returns 0-11 (0 = January, 11 = December)
   * We add 1 to get 1-12, then pad with leading zero if needed
   * 
   * padStart(2, '0') ensures 2 digits:
   * - 1 → "01"
   * - 12 → "12"
   * 
   * Example: December (month 11) → 11 + 1 = 12 → "12"
   */
  const month = String(date.getMonth() + 1).padStart(2, '0')
  
  /**
   * STEP 4: Extract Day
   * 
   * getDate() returns the day of the month (1-31)
   * We pad with leading zero if needed
   * 
   * Example: Day 4 → "04", Day 15 → "15"
   */
  const day = String(date.getDate()).padStart(2, '0')
  
  /**
   * STEP 5: Generate Random Number
   * 
   * Generate a random 5-digit number (00000-99999)
   * 
   * Math.random() returns 0-0.999... (never exactly 1)
   * Math.random() * 100000 returns 0-99999.999...
   * Math.floor() rounds down to integer (0-99999)
   * padStart(5, '0') ensures 5 digits with leading zeros
   * 
   * Example: 1234 → "01234", 98765 → "98765"
   */
  const random = String(Math.floor(Math.random() * 100000)).padStart(5, '0')
  
  /**
   * STEP 6: Combine into Order Number
   * 
   * Combine all parts with hyphens
   * Example: "ORD-20241204-12345"
   */
  return `ORD-${year}${month}${day}-${random}`
}

/**
 * Calculate Cart Totals
 * 
 * This function calculates the total cost of items in a shopping cart.
 * It sums up all item prices (considering sale prices) and adds shipping charges.
 * 
 * WHAT IT CALCULATES:
 * 1. Subtotal: Sum of all item prices × quantities
 * 2. Shipping Charges: Additional shipping cost
 * 3. Total: Subtotal + Shipping Charges
 * 
 * PRICE LOGIC:
 * - If item has salePrice, use that (discounted price)
 * - Otherwise, use regular price
 * - If no price found, use 0
 * 
 * EXAMPLE:
 * Items:
 *   - Item 1: price=5000, salePrice=3500, quantity=2 → 3500 × 2 = 7000
 *   - Item 2: price=3000, salePrice=null, quantity=1 → 3000 × 1 = 3000
 * Shipping: 500
 * 
 * Result:
 *   - subtotal: 10000
 *   - shippingCharges: 500
 *   - total: 10500
 * 
 * @param {Array} items - Array of cart items
 * @param {Object} items[].productVariation - Product variation object
 * @param {Object} items[].productVariation.product - Product object
 * @param {number} items[].productVariation.product.price - Regular price
 * @param {number} items[].productVariation.product.salePrice - Sale price (optional)
 * @param {number} items[].quantity - Quantity of this item
 * @param {number} shippingCharges - Shipping charges (default: 0)
 * @returns {object} Object with subtotal, shippingCharges, and total
 */
export function calculateCartTotals(items, shippingCharges = 0) {
  /**
   * STEP 1: Calculate Subtotal
   * 
   * Use Array.reduce() to sum up all item prices
   * 
   * reduce() iterates through each item and accumulates a sum:
   * - sum: Accumulated total (starts at 0)
   * - item: Current cart item
   * 
   * For each item:
   * 1. Get the price (salePrice if available, otherwise regular price)
   * 2. Multiply by quantity
   * 3. Add to sum
   */
  const subtotal = items.reduce((sum, item) => {
    /**
     * Get the price for this item
     * 
     * Optional chaining (?.) safely accesses nested properties:
     * - item.productVariation?.product?.salePrice
     *   If any part is null/undefined, returns undefined instead of error
     * 
     * Logical OR (||) provides fallback:
     * - If salePrice exists, use it
     * - Otherwise, try regular price
     * - If neither exists, use 0
     * 
     * parseFloat() converts string prices to numbers
     */
    const price = parseFloat(item.productVariation?.product?.salePrice || item.productVariation?.product?.price || 0)
    
    /**
     * Add this item's total to the sum
     * 
     * price * item.quantity gives the total for this item
     * Example: price=5000, quantity=2 → 10000
     */
    return sum + price * item.quantity
  }, 0) // Start with 0 (initial value)

  /**
   * STEP 2: Format and Return Totals
   * 
   * Format all numbers to 2 decimal places to avoid floating-point errors
   * 
   * toFixed(2) converts to string with 2 decimals: 10000.5 → "10000.50"
   * parseFloat() converts back to number: "10000.50" → 10000.5
   * 
   * This ensures consistent decimal precision
   */
  return {
    subtotal: parseFloat(subtotal.toFixed(2)),                    // Subtotal with 2 decimals
    shippingCharges: parseFloat(shippingCharges.toFixed(2)),      // Shipping with 2 decimals
    total: parseFloat((subtotal + shippingCharges).toFixed(2)),   // Total with 2 decimals
  }
}

/**
 * Check if product is in stock
 * @param {object} variation - Product variation
 * @returns {boolean} True if in stock
 */
export function isInStock(variation) {
  return variation.stockQuantity > 0
}

/**
 * Get error response object
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {object} details - Additional error details
 * @returns {object} Error response object
 */
export function errorResponse(message, code = 'ERROR', details = {}) {
  return {
    error: {
      message,
      code,
      details,
    },
  }
}

/**
 * Get success response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @returns {object} Success response object
 */
export function successResponse(data = null, message = 'Success') {
  return {
    success: true,
    message,
    ...(data && { data }),
  }
}

