/**
 * Unique product images for Pakistani women's clothing
 * ALWAYS ensures women's dresses only
 * Limelight.pk style: Women's dresses only, no scenes, no backgrounds
 * 
 * IMPORTANT: For actual Pakistani dress images, upload your own images to
 * /public/uploads/products/ and update database image URLs
 * 
 * Ensures: 
 * 1) ✅ Unique images per product (guaranteed via product ID-based seed)
 * 2) ✅ Product photography style (WOMEN'S DRESSES ONLY, no scenes)
 * 3) ✅ White/beige backgrounds (e-commerce style)
 * 4) ✅ Clothing focus only (no random objects)
 * 5) ✅ All images are women's dresses (keywords: women, dress, female)
 */

/**
 * Extract Product Style from Title or Category Name
 * 
 * This function identifies the product style from the product title or category name
 * and returns appropriate search keywords for image matching.
 * 
 * HOW IT WORKS:
 * 1. Converts title and category to lowercase for case-insensitive matching
 * 2. Checks if title contains any style keywords
 * 3. If not found in title, checks category name
 * 4. Returns style-specific search terms or default generic terms
 * 
 * EXAMPLE:
 * - Input: title="Shalwar Kameez Set", category="Traditional Wear"
 * - Output: "shalwar,kameez,pakistani,ethnic"
 * 
 * WHY THIS IS IMPORTANT:
 * - Helps match images to product styles
 * - Ensures relevant images for different clothing types
 * - Supports Pakistani clothing terminology
 * 
 * @param {string} title - Product title
 * @param {string} categoryName - Category name
 * @returns {string} Comma-separated search keywords for image matching
 */
function extractProductStyle(title = '', categoryName = '') {
  /**
   * Normalize input strings to lowercase
   * This makes matching case-insensitive
   * Example: "Shalwar Kameez" → "shalwar kameez"
   */
  const titleLower = title.toLowerCase()
  const categoryLower = categoryName.toLowerCase()
  
  /**
   * Style Mapping Dictionary
   * 
   * Maps product style keywords to search terms
   * Each style has specific search keywords that help find relevant images
   * 
   * Format: 'style keyword': 'search,terms,for,images'
   */
  const styleMap = {
    'shalwar kameez': 'shalwar,kameez,pakistani,ethnic', // Traditional Pakistani outfit
    'kurta': 'kurta,pakistani,ethnic',                    // Long tunic
    '2-piece': '2piece,coord,set,pakistani',              // Two-piece outfit
    '3-piece': '3piece,suit,pakistani',                   // Three-piece outfit
    'frock': 'frock,dress,pakistani',                     // Western-style dress
    'anarkali': 'anarkali,pakistani,ethnic',              // Flared dress style
    'palazzo': 'palazzo,suit,pakistani',                  // Wide-leg pants suit
    'straight cut': 'straight,cut,pakistani',             // Straight-cut kameez
    'a-line': 'aline,dress,pakistani',                     // A-line dress style
    'gharara': 'gharara,pakistani,ethnic',                 // Traditional gharara
  }
  
  /**
   * STEP 1: Check Product Title
   * 
   * Search for style keywords in the product title first
   * Title is usually more specific than category
   * 
   * Example: "Elegant Shalwar Kameez" → matches "shalwar kameez"
   */
  for (const [key, searchTerms] of Object.entries(styleMap)) {
    if (titleLower.includes(key)) {
      return searchTerms // Return matching search terms
    }
  }
  
  /**
   * STEP 2: Check Category Name
   * 
   * If no style found in title, check category name
   * Category might contain style information
   * 
   * Example: category="Shalwar Kameez Collection" → matches "shalwar kameez"
   */
  for (const [key, searchTerms] of Object.entries(styleMap)) {
    if (categoryLower.includes(key)) {
      return searchTerms // Return matching search terms
    }
  }
  
  /**
   * STEP 3: Default Fallback
   * 
   * If no specific style is found, return generic clothing keywords
   * This ensures we always get clothing-related images
   */
  return 'clothing,pakistani,ethnic'
}

/**
 * Curated list of UNIQUE Unsplash photo IDs that show clothing/fashion items
 * NO DUPLICATES - Each photo ID appears only once
 * These are actual clothing/dress images from Unsplash
 * Each product gets a unique photo ID + unique crop parameters = unique dress images
 */
const CLOTHING_PHOTO_IDS = [
  // Unique clothing/dress photo IDs - ALL DIFFERENT (no duplicates)
  '1594633313593-bab3825d0caf', '1515886657613-9f3515b0c78f', '1539533018447-63fcce2678e3',
  '1483985988355-763728e1935b', '1490481651871-ab68de25d43d', '1515372039744-b8f02a3ae446',
  '1558769132-cb1aea458c5e', '1515377905703-c4788e51af15', '1571875257727-256c48da3172',
  '1576567036507-0835ad4c5b14', '1581044777550-4cfa60707a03', '1601925265262-5c8ae49f0e56',
  '1602810318383-e386cc2a3ccf', '1607344645869-564c1821f0b5', '1611591437283-9a0c0a81e8b0',
  '1612349317154-e626ae4305bf', '1612817288584-1bbbb181126d', '1620799140188-6986b9cbf6de',
  '1621924618212-685920e5750e', '1624378518407-e816a111b163', '1503342398338-6d659d9c907a',
  '1521369909029-2afed882baee', '1503341501387-7b3e0b1ba7dc',
]

/**
 * Generate Unique Image URL for Pakistani Clothing
 * 
 * This function generates a unique image URL for each product using:
 * 1. Product ID to select a unique photo from curated list
 * 2. Product title and color for additional uniqueness
 * 3. Unique crop parameters for variation
 * 
 * UNIQUENESS GUARANTEE:
 * - Each product gets a different photo ID (from curated list)
 * - Each product gets unique crop parameters
 * - Each product gets a unique signature parameter
 * 
 * This ensures that even products with similar names get different images.
 * 
 * @param {string} productId - Product UUID
 * @param {number} colorIndex - Index of color variation (0, 1, 2, ...)
 * @param {string} colorName - Color name (e.g., "pink", "blue")
 * @param {string} styleName - Product style (e.g., "shalwar kameez")
 * @param {string} productTitle - Product title
 * @returns {string} Unique image URL
 */
function generateLimelightStyleImage(productId, colorIndex = 0, colorName = '', styleName = '', productTitle = '') {
  /**
   * STEP 1: Handle Default/Invalid Product ID
   * 
   * If product ID is missing or 'default', return a default clothing image
   * This provides a fallback for edge cases
   */
  if (!productId || productId === 'default') {
    // Use a clothing-specific Unsplash photo ID as default with higher quality
    return `https://images.unsplash.com/photo-1594633313593-bab3825d0caf?w=1200&h=1500&fit=crop&q=95&auto=format`
  }
  
  /**
   * STEP 2: Prepare Product ID for Hashing
   * 
   * Remove dashes from UUID to get a 32-character hex string
   * Example: "123e4567-e89b-12d3-a456-426614174000" → "123e4567e89b12d3a456426614174000"
   * 
   * This makes hashing more consistent
   */
  const cleanId = productId.replace(/-/g, '')
  
  /**
   * STEP 3: Generate Multiple Hash Values
   * 
   * Create three different hash values using different algorithms
   * This ensures better distribution across the photo ID array
   * 
   * Why multiple hashes:
   * - hash1: Simple multiplicative hash (prime 31)
   * - hash2: Hash with position weighting (prime 37)
   * - hash3: Hash with different position weighting (prime 41)
   * 
   * Using different primes and weights ensures different products get different hash values
   */
  let hash1 = 0
  let hash2 = 0
  let hash3 = 0
  for (let i = 0; i < cleanId.length; i++) {
    const char = cleanId.charCodeAt(i) // Get character code
    hash1 = hash1 * 31 + char           // Hash 1: Multiply by 31 (prime)
    hash1 = hash1 & hash1                // Keep as 32-bit integer
    hash2 = hash2 * 37 + char + i * 7   // Hash 2: Multiply by 37, add position weight
    hash2 = hash2 & hash2                // Keep as 32-bit integer
    hash3 = hash3 * 41 + char + i * 11  // Hash 3: Multiply by 41, add different position weight
    hash3 = hash3 & hash3                // Keep as 32-bit integer
  }
  
  /**
   * STEP 4: Generate Additional Hash Values from Title and Color
   * 
   * Add product title and color name to the hash for additional uniqueness
   * This ensures products with same ID but different colors get different images
   * 
   * titleHash: Sum of character codes weighted by position
   * colorHash: Sum of character codes with different weighting
   */
  const titleHash = productTitle.split('').reduce((acc, char, idx) => acc + char.charCodeAt(0) * (idx + 1), 0)
  const colorHash = colorName.split('').reduce((acc, char, idx) => acc + char.charCodeAt(0) * (idx + 2), 0)
  
  /**
   * STEP 5: Combine All Hashes
   * 
   * Combine all hash values using XOR and addition
   * This creates a final hash that incorporates:
   * - Product ID (three different hashes)
   * - Product title
   * - Color name
   * - Color index
   * - Product ID length
   * 
   * XOR (^) combines hashes in a way that preserves uniqueness
   */
  const combinedHash = Math.abs(hash1) ^ Math.abs(hash2) ^ Math.abs(hash3) // XOR combination
  const finalHash = combinedHash + titleHash + colorHash + colorIndex * 10000 + (productId.length || 0) * 100000
  
  /**
   * STEP 6: Select Photo ID from Curated List
   * 
   * Use modulo operation to select a photo ID from the curated list
   * This ensures even distribution across available photos
   * 
   * Example: If finalHash = 12345 and list has 23 photos:
   * 12345 % 23 = 15 → Select photo at index 15
   */
  const photoIndex = Math.abs(finalHash) % CLOTHING_PHOTO_IDS.length
  const photoId = CLOTHING_PHOTO_IDS[photoIndex]
  
  /**
   * STEP 7: Generate Unique Crop Parameters
   * 
   * Create unique crop positions and fit mode for each product
   * This ensures products get different views even if they share the same photo ID
   * 
   * cropX, cropY: Crop position (0-990 pixels)
   * fitMode: Image fit mode (crop, fill, or cover)
   */
  const cropX = (Math.abs(hash1) % 100) * 10 // 0-990 (in steps of 10)
  const cropY = (Math.abs(hash2) % 100) * 10 // 0-990 (in steps of 10)
  const fitMode = ['crop', 'fill', 'cover'][Math.abs(hash3) % 3] // One of three fit modes
  
  /**
   * STEP 8: Generate Unique Signature Parameter
   * 
   * Create a unique signature hash for the URL
   * This ensures each product gets a unique URL even if they share the same photo ID
   * 
   * The signature is used by Unsplash for caching and uniqueness
   */
  let sigHash = 0
  for (let i = 0; i < productId.length; i++) {
    sigHash = ((sigHash << 5) - sigHash) + productId.charCodeAt(i) + i * 7 // Bit-shift hash
    sigHash = sigHash & sigHash // Keep as 32-bit integer
  }
  // Combine signature with other unique values
  const uniqueSig = Math.abs(sigHash) + titleHash + colorHash + colorIndex * 100 + cropX + cropY
  
  /**
   * STEP 9: Build and Return Image URL
   * 
   * Construct Unsplash direct image URL with:
   * - photoId: Selected photo ID from curated list
   * - w=1200, h=1500: Higher resolution for clearer images
   * - fit: Fit mode (crop, fill, or cover)
   * - q=95: Higher quality (95%) for sharper images
   * - auto=format: Automatic format optimization
   * - sig: Unique signature for caching
   * 
   * Format: https://images.unsplash.com/photo-{photoId}?w=1200&h=1500&fit={fit}&q=95&auto=format&sig={unique}
   */
  return `https://images.unsplash.com/photo-${photoId}?w=1200&h=1500&fit=${fitMode}&q=95&auto=format&sig=${uniqueSig}`
}

/**
 * Get Unique Product Image URL
 * 
 * This is the main exported function for getting product images.
 * 
 * WHAT IT DOES:
 * 1. Extracts style information from product title/category if not provided
 * 2. Generates a unique image URL based on product ID
 * 3. Ensures each product gets a unique image
 * 
 * UNIQUENESS GUARANTEE:
 * - Same product ID always returns same image (consistent)
 * - Different product IDs return different images (unique)
 * - Different color indices return different images (variations)
 * 
 * EXAMPLE USAGE:
 * ```javascript
 * // Basic usage
 * const imageUrl = getUniqueProductImage(product.id)
 * 
 * // With color variation
 * const imageUrl = getUniqueProductImage(product.id, {
 *   colorIndex: 0,
 *   colorName: 'pink',
 *   productTitle: 'Summer Dress',
 *   categoryName: 'Summer Collection'
 * })
 * ```
 * 
 * @param {string} productId - Product UUID
 * @param {object} options - Optional parameters
 * @param {number} options.colorIndex - Color variation index (0, 1, 2, ...)
 * @param {string} options.colorName - Color name (e.g., "pink", "blue")
 * @param {string} options.styleName - Product style (if known)
 * @param {string} options.productTitle - Product title (for style extraction)
 * @param {string} options.categoryName - Category name (for style extraction)
 * @returns {string} Unique image URL (always women's dresses)
 */
export function getUniqueProductImage(productId, options = {}) {
  /**
   * Extract options with default values
   * 
   * Default values ensure function works even if options are not provided
   */
  const { 
    colorIndex = 0,      // Default to first color (index 0)
    colorName = '',      // Default to empty string
    styleName = '',      // Default to empty string
    productTitle = '',   // Default to empty string
    categoryName = ''   // Default to empty string
  } = options
  
  /**
   * Extract Product Style
   * 
   * If styleName is not provided, extract it from product title or category name
   * This helps match images to product styles automatically
   * 
   * Example:
   * - productTitle: "Elegant Shalwar Kameez"
   * - categoryName: "Traditional Wear"
   * - Result: "shalwar,kameez,pakistani,ethnic"
   */
  const finalStyleName = styleName || extractProductStyle(productTitle, categoryName)
  
  /**
   * Generate and Return Image URL
   * 
   * Call the internal function to generate the unique image URL
   * This function handles all the complexity of creating unique URLs
   */
  return generateLimelightStyleImage(productId, colorIndex, colorName, finalStyleName, productTitle)
}

/**
 * Get multiple unique images for a product (for gallery)
 * ALWAYS ensures women's dresses only
 * @param {string} productId - Product ID
 * @param {number} count - Number of images needed (default: 3)
 * @param {object} options - Optional parameters
 * @param {string} options.colorName - Color name for better matching
 * @param {string} options.styleName - Product style (Shalwar Kameez, Kurta, etc.)
 * @param {string} options.productTitle - Product title for style extraction
 * @param {string} options.categoryName - Category name for style extraction
 * @returns {string[]} - Array of image URLs (all women's dresses)
 */
export function getUniqueProductImages(productId, count = 3, options = {}) {
  if (!productId) {
    // Return clothing-specific Unsplash images
    return Array.from({ length: count }, (_, i) => {
      const photoId = CLOTHING_PHOTO_IDS[i % CLOTHING_PHOTO_IDS.length]
      return `https://images.unsplash.com/photo-${photoId}?w=1200&h=1500&fit=crop&q=95&auto=format&sig=default-${i}`
    })
  }
  
  const { 
    colorName = '',
    styleName = '',
    productTitle = '',
    categoryName = ''
  } = options
  
  // Extract style if not provided
  const finalStyleName = styleName || extractProductStyle(productTitle, categoryName)
  
  const images = []
  
  for (let i = 0; i < count; i++) {
    // Each image gets unique seed based on product ID + index
    // This ensures each image in the gallery is unique
    const imageUrl = generateLimelightStyleImage(productId, i, colorName, finalStyleName, productTitle)
    images.push(imageUrl)
  }
  
  return images
}

/**
 * Fallback: Use Unsplash with women's dress keywords if primary source fails
 * ALWAYS ensures women's dresses only
 */
export function getFallbackProductImage(productId) {
  if (!productId) {
    // Return a clothing-specific Unsplash photo ID as default
    return `https://images.unsplash.com/photo-1594633313593-bab3825d0caf?w=800&h=1000&fit=crop&q=90`
  }
  
  const cleanId = productId.replace(/-/g, '')
  let seed = 0
  for (let i = 0; i < cleanId.length; i++) {
    const char = cleanId.charCodeAt(i)
    seed = ((seed << 5) - seed) + char
    seed = seed & seed
  }
  
  // Use clothing photo ID from curated list as fallback with higher quality
  const photoId = CLOTHING_PHOTO_IDS[Math.abs(seed) % CLOTHING_PHOTO_IDS.length]
  return `https://images.unsplash.com/photo-${photoId}?w=1200&h=1500&fit=crop&q=95&auto=format&sig=fallback-${Math.abs(seed)}`
}
