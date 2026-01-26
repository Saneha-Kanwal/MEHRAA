/**
 * Product type synonym mapping for natural language processing
 * Maps Urdu (Romanized) and English product type names to standard categories
 */

export const productTypeSynonyms = {
  dress: ['dress', 'kameez', 'kurta', 'frock', 'gown'],
  kameez: ['kameez', 'kameez', 'shalwar kameez', 'suit'],
  kurta: ['kurta', 'kurti', 'kurti', 'long top'],
  top: ['top', 'blouse', 'shirt', 't-shirt', 'tee'],
  jeans: ['jeans', 'pants', 'trousers', 'pant'],
  western_dress: ['western dress', 'western', 'gown', 'evening dress', 'party dress'],
  shalwar: ['shalwar', 'trouser', 'pants'],
  dupatta: ['dupatta', 'scarf', 'chunni', 'chunari'],
  jacket: ['jacket', 'coat', 'blazer'],
  skirt: ['skirt', 'lehenga', 'ghagra'],
  saree: ['saree', 'sari', 'sari'],
}

/**
 * Resolve product type synonym to standard category
 * @param {string} productInput - User input product type (e.g., "kameez", "dress")
 * @returns {string|null} - Standard product type or null if not found
 */
export function resolveProductTypeSynonym(productInput) {
  if (!productInput) return null
  
  const normalized = productInput.toLowerCase().trim()
  
  // Direct match
  if (productTypeSynonyms[normalized]) {
    return normalized
  }
  
  // Search in synonym arrays
  for (const [standardType, synonyms] of Object.entries(productTypeSynonyms)) {
    if (synonyms.some(syn => normalized.includes(syn) || syn.includes(normalized))) {
      return standardType
    }
  }
  
  return null
}

/**
 * Get all synonyms for a product type
 * @param {string} productType - Standard product type name
 * @returns {string[]} - Array of synonyms including the type itself
 */
export function getProductTypeSynonyms(productType) {
  return productTypeSynonyms[productType] || [productType]
}

/**
 * Map product type to category name (for database queries)
 * @param {string} productType - Product type from synonyms
 * @returns {string|null} - Category name or null
 */
export function mapProductTypeToCategory(productType) {
  const categoryMap = {
    dress: 'Summer Collection',
    kameez: 'Summer Collection',
    kurta: 'Summer Collection',
    top: 'Summer Collection',
    jeans: 'Summer Collection',
    western_dress: 'Summer Collection',
    // Add more mappings as needed
  }
  
  return categoryMap[productType] || null
}

