/**
 * ============================================================================
 * NATURAL LANGUAGE PROCESSING (NLP) PARSER
 * ============================================================================
 * 
 * This module parses natural language user queries to extract product filters.
 * 
 * WHAT IT DOES:
 * 1. Extracts color preferences from user messages
 * 2. Identifies product types (dress, kameez, etc.)
 * 3. Parses size, height, weight, and body shape
 * 4. Extracts price ranges
 * 5. Identifies style tags (summer, winter, formal, casual, etc.)
 * 6. Extracts keywords for text matching
 * 
 * SUPPORTED LANGUAGES:
 * - English
 * - Urdu/Hindi (Romanized)
 * 
 * EXAMPLES:
 * - "I want a pink summer dress" → { color: 'pink', tags: ['summer'], product_type: 'dress' }
 * - "Gulabi kameez chahiye" → { color: 'pink', product_type: 'kameez' }
 * - "Show me dresses under 5000" → { product_type: 'dress', price_range: { max: 5000 } }
 */

// Import utility functions for resolving synonyms and parsing measurements
// resolveColorSynonym: Converts color names to standard format (e.g., "gulabi" → "pink")
import { resolveColorSynonym } from '@/utils/agent/color-synonyms'

// resolveProductTypeSynonym: Converts product type names to standard format
// mapProductTypeToCategory: Maps product types to categories
import { resolveProductTypeSynonym, mapProductTypeToCategory } from '@/utils/agent/product-type-synonyms'

// Import measurement parsers
// parsePriceRange: Extracts price ranges (e.g., "under 5000" → { max: 5000 })
// parseHeight: Extracts height measurements
// parseWeight: Extracts weight measurements
// parseBodyShape: Identifies body shape mentions
import { parsePriceRange, parseHeight, parseWeight, parseBodyShape } from '@/utils/agent/measurement-parser'

/**
 * Parse Natural Language Query
 * 
 * This is the main function that extracts all filters from a user's message.
 * 
 * HOW IT WORKS:
 * 1. Normalizes the message (lowercase, trim)
 * 2. Extracts color, size, measurements, price, product type, and tags
 * 3. Returns a structured filter object
 * 
 * EXAMPLE INPUT:
 * "I want a pink summer dress in size M under 5000 rupees"
 * 
 * EXAMPLE OUTPUT:
 * {
 *   color: 'pink',
 *   size: 'M',
 *   product_type: 'dress',
 *   tags: ['summer'],
 *   price_range: { max: 5000 },
 *   category: 'Summer Collection',
 *   height: null,
 *   weight: null,
 *   body_shape: null
 * }
 * 
 * @param {string} message - User's natural language message
 * @returns {Object} Filter object with extracted information
 */
export function parseQuery(message) {
  /**
   * STEP 1: Validate Input
   * 
   * If message is empty or not a string, return empty filters
   * This prevents errors and provides a safe default
   */
  if (!message || typeof message !== 'string') {
    return {
      color: null,
      price_range: null,
      category: null,
      product_type: null,
      tags: [],
      size: null,
      height: null,
      weight: null,
      body_shape: null
    }
  }

  /**
   * STEP 2: Normalize Message
   * 
   * Convert to lowercase and trim whitespace
   * This makes matching case-insensitive and removes extra spaces
   * 
   * Example: "I Want A PINK Dress" → "i want a pink dress"
   */
  const normalized = message.toLowerCase().trim()
  
  /**
   * STEP 3: Initialize Filter Object
   * 
   * Create an object to store all extracted filters
   * All filters start as null/empty and are populated as we parse
   */
  const filters = {
    color: null,           // Color preference (e.g., 'pink', 'blue')
    price_range: null,     // Price range object { min, max }
    category: null,        // Category name (e.g., 'Summer Collection')
    product_type: null,     // Product type (e.g., 'dress', 'kameez')
    tags: [],              // Style tags (e.g., ['summer', 'formal'])
    size: null,            // Size (e.g., 'S', 'M', 'L', 'XL')
    height: null,          // Height in cm
    weight: null,          // Weight in kg
    body_shape: null       // Body shape (e.g., 'hourglass', 'pear')
  }

  /**
   * STEP 4: Extract Color Preference
   * 
   * Search for color keywords in the message
   * Supports both English and Urdu/Hindi (Romanized) color names
   */
  const colorKeywords = [
    // English colors
    'pink', 'red', 'blue', 'green', 'yellow', 'black', 'white', 'purple',
    'orange', 'brown', 'grey', 'gray', 'beige', 'navy', 'maroon', 'peach',
    'gold', 'silver', 'cream', 'mint', 'lavender', 'coral', 'sage', 'teal', 'burgundy',
    // Urdu/Hindi (Romanized) colors
    'gulabi',  // pink
    'laal',    // red
    'neela',   // blue
    'hara',    // green
    'peela',   // yellow
    'kaala',   // black
    'safed',   // white
    'jamuni',  // purple
    'narangi', // orange
    'bhoora'   // brown
  ]

  /**
   * Check for "dark color" or "dark" requests
   * 
   * If user mentions "dark", add 'dark' tag
   * This helps filter for darker shades of colors
   */
  if (normalized.includes('dark') || normalized.includes('dark color')) {
    filters.tags = filters.tags || []
    filters.tags.push('dark')
  }

  /**
   * Search for color keywords in the normalized message
   * 
   * We iterate through all color keywords and check if they appear in the message
   * Once found, we resolve the synonym (e.g., "gulabi" → "pink") and break
   */
  for (const keyword of colorKeywords) {
    if (normalized.includes(keyword)) {
      // Resolve synonym to standard color name
      const resolvedColor = resolveColorSynonym(keyword)
      if (resolvedColor) {
        filters.color = resolvedColor // Set the color filter
        break // Stop searching once we find a color
      }
    }
  }

  /**
   * STEP 5: Extract Size
   * 
   * Search for size mentions using regex pattern
   * Pattern matches: "size S", "sizes M", "small", "medium", "large", etc.
   */
  const sizeMatch = normalized.match(/\b(size|sizes)?\s*(s|m|l|xl|xxl|small|medium|large|extra\s*large)\b/i)
  if (sizeMatch) {
    // Extract the size string from the match (group 2)
    const sizeStr = sizeMatch[2].toUpperCase()
    
    /**
     * Map common size names to standard size codes
     * 
     * This normalizes different ways of expressing sizes:
     * - "small" → "S"
     * - "medium" → "M"
     * - "large" → "L"
     * - "extra large" → "XL"
     */
    const sizeMap = {
      'S': 'S', 'SMALL': 'S',
      'M': 'M', 'MEDIUM': 'M',
      'L': 'L', 'LARGE': 'L',
      'XL': 'XL', 'EXTRALARGE': 'XL', 'EXTRA LARGE': 'XL',
      'XXL': 'XXL'
    }
    // Use mapped size or original if not in map
    filters.size = sizeMap[sizeStr] || sizeStr
  }

  /**
   * STEP 6: Extract Measurements
   * 
   * Parse height, weight, and body shape from the message
   * These use specialized parsing functions that handle various formats
   */
  
  // Extract height (e.g., "5 feet 6 inches" → 167.64 cm)
  filters.height = parseHeight(message)

  // Extract weight (e.g., "60 kg" → 60)
  filters.weight = parseWeight(message)

  // Extract body shape (e.g., "hourglass", "pear", "apple")
  filters.body_shape = parseBodyShape(message)

  /**
   * STEP 7: Extract Price Range
   * 
   * Parse price range from message
   * Examples:
   * - "under 5000" → { max: 5000 }
   * - "between 2000 and 5000" → { min: 2000, max: 5000 }
   * - "above 3000" → { min: 3000 }
   */
  filters.price_range = parsePriceRange(message)

  /**
   * STEP 8: Extract Product Type
   * 
   * Search for product type keywords (dress, kameez, kurta, etc.)
   * This helps identify what kind of clothing the user is looking for
   */
  const productTypeKeywords = [
    // Common product types
    'dress', 'kameez', 'kurta', 'top', 'blouse', 'jeans', 'pants',
    'western', 'shalwar', 'dupatta', 'jacket', 'skirt', 'lehenga', 'saree',
    'frock', '2-piece', '2 piece', '3-piece', '3 piece', 'coord', 'co-ord'
  ]

  /**
   * Search for product type keywords
   * 
   * When found, resolve to standard product type and map to category
   * Example: "kameez" → product_type: "kameez", category: "Traditional Wear"
   */
  for (const keyword of productTypeKeywords) {
    if (normalized.includes(keyword)) {
      // Resolve synonym to standard product type
      const resolvedType = resolveProductTypeSynonym(keyword)
      if (resolvedType) {
        filters.product_type = resolvedType // Set product type
        filters.category = mapProductTypeToCategory(resolvedType) // Map to category
        break // Stop searching once we find a product type
      }
    }
  }

  /**
   * STEP 9: Extract Style Tags
   * 
   * Identify style keywords that help filter products
   * Tags include: formal, casual, party, summer, winter, elegant, trendy
   * 
   * These tags are used to:
   * - Filter by season (summer/winter)
   * - Filter by occasion (formal/casual/party)
   * - Filter by style (elegant/trendy)
   */
  const styleTags = []
  
  /**
   * Style keywords mapping
   * 
   * Each tag has multiple keywords that can trigger it
   * Supports both English and Urdu/Hindi (Romanized)
   */
  const styleKeywords = {
    'formal': ['formal', 'office', 'professional'],           // Formal wear
    'casual': ['casual', 'everyday', 'comfortable'],         // Casual wear
    'party': ['party', 'evening', 'occasion', 'concert', 'event'], // Party wear
    'summer': ['summer', 'lightweight', 'breathable', 'garmi', 'garmi ka'], // Summer collection
    'winter': ['winter', 'warm', 'cozy', 'woolen', 'sardi', 'sardi ka'],    // Winter collection
    'elegant': ['elegant', 'sophisticated', 'classy'],        // Elegant style
    'trendy': ['trendy', 'fashionable', 'modern']            // Trendy style
  }

  /**
   * Check each style keyword category
   * 
   * If any keyword in a category is found in the message, add that tag
   * Example: "summer dress" → tags: ['summer']
   */
  for (const [tag, keywords] of Object.entries(styleKeywords)) {
    // Check if any keyword in this category appears in the message
    if (keywords.some(keyword => normalized.includes(keyword))) {
      styleTags.push(tag) // Add tag to the list
    }
  }

  // Set the tags array in filters
  filters.tags = styleTags

  /**
   * STEP 10: Return Extracted Filters
   * 
   * Return the complete filter object with all extracted information
   * This will be used by the product search function to filter products
   */
  return filters
}

/**
 * Extract Search Keywords from Message
 * 
 * This function extracts meaningful keywords from a user message
 * for text-based product matching.
 * 
 * WHAT IT DOES:
 * 1. Splits message into words
 * 2. Removes stop words (common words that don't add meaning)
 * 3. Removes very short words
 * 4. Returns array of meaningful keywords
 * 
 * EXAMPLE:
 * Input: "I want to find a pink summer dress"
 * Output: ['pink', 'summer', 'dress']
 * 
 * WHY REMOVE STOP WORDS:
 * Stop words like "the", "a", "is" don't help with product matching
 * Removing them makes the search more focused on meaningful terms
 * 
 * @param {string} message - User's message
 * @returns {string[]} Array of extracted keywords
 */
export function extractKeywords(message) {
  /**
   * If message is empty, return empty array
   * This prevents errors and provides safe default
   */
  if (!message) return []

  /**
   * Stop Words List
   * 
   * These are common words that don't add meaning to product searches
   * We remove them to focus on meaningful keywords
   * 
   * Includes:
   * - English stop words: the, a, an, and, or, but, etc.
   * - English verbs: is, are, was, were, have, has, etc.
   * - English pronouns: me, my, you, your, he, she, etc.
   * - Urdu/Hindi (Romanized) stop words: mujhe, main, aap, ko, ka, ki, etc.
   * - Common action words: show, find, search, want, need, etc.
   */
  const stopWords = [
    // English articles and conjunctions
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from',
    // English verbs
    'is', 'are', 'was', 'were', 'be', 'been',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
    'could', 'may', 'might', 'must', 'can',
    // English pronouns
    'me', 'my', 'myself', 'we', 'our', 'ours', 'you', 'your', 'yours',
    'he', 'she', 'it', 'they', 'them', 'this', 'that', 'these', 'those', 'i',
    // Urdu/Hindi (Romanized) stop words
    'mujhe',  // me
    'main',   // I
    'aap',    // you (formal)
    'ko',     // to/for (postposition)
    'ka',     // of (masculine)
    'ki',     // of (feminine)
    'ke',     // of (plural)
    'se',     // from/with
    'mein',   // in
    'par',    // on
    'hai',    // is (singular)
    'hain',   // are (plural)
    // Common action words (not useful for product matching)
    'show', 'find', 'search', 'want', 'need',
    'chahiye',  // want (Urdu/Hindi)
    'dhundho', // find (Urdu/Hindi)
    'dikhao'   // show (Urdu/Hindi)
  ]

  /**
   * STEP 1: Normalize and Clean Message
   * 
   * Process the message through a chain of operations:
   * 1. toLowerCase(): Convert to lowercase for case-insensitive matching
   * 2. replace(): Remove punctuation (keep only word characters and spaces)
   * 3. split(): Split into array of words
   * 4. filter(): Keep only meaningful words
   */
  const words = message.toLowerCase() // Convert to lowercase
    .replace(/[^\w\s]/g, ' ') // Remove punctuation (keep only word chars and spaces)
    // Example: "I want a pink dress!" → "I want a pink dress "
    .split(/\s+/) // Split by whitespace into array of words
    // Example: "I want a pink dress" → ["I", "want", "a", "pink", "dress"]
    .filter(word => word.length > 2 && !stopWords.includes(word))
    // Filter out:
    // - Words shorter than 3 characters (too short to be meaningful)
    // - Stop words (common words that don't add meaning)
    // Example: ["I", "want", "a", "pink", "dress"] → ["pink", "dress"]

  /**
   * STEP 2: Remove Duplicates
   * 
   * Use Set to remove duplicate keywords
   * Then convert back to array using spread operator
   * 
   * Example: ["pink", "dress", "pink"] → ["pink", "dress"]
   */
  return [...new Set(words)] // Remove duplicates and return as array
}
