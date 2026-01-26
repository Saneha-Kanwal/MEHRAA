/**
 * Intent classification for agent messages
 * Classifies user messages into: size_recommendation, product_search, hybrid, clarification, fallback
 */

/**
 * Classify user intent from message and current slots
 * @param {string} message - User message
 * @param {Object} slots - Current collected slots
 * @returns {string} - Intent: size_recommendation | product_search | hybrid | clarification | fallback
 */
export function classifyIntent(message, slots = {}) {
  if (!message || typeof message !== 'string') {
    return 'fallback'
  }

  const normalized = message.toLowerCase().trim()

  // Keywords for size recommendation
  const sizeKeywords = [
    'size', 'sizes', 'measurement', 'measurements',
    'height', 'weight', 'body shape', 'fit',
    'recommend size', 'size recommend', 'what size',
    'kya size', 'size kya', 'size batao', 'size batain'
  ]

  // Keywords for product search
  const productKeywords = [
    'search', 'find', 'show', 'look for', 'want', 'need',
    'chahiye', 'dhundho', 'dikhao', 'dekho',
    'pink', 'red', 'blue', 'color', 'price', 'under', 'above', 'between',
    'dress', 'kameez', 'kurta', 'top', 'jeans'
  ]

  // Check for size-related keywords
  const hasSizeIntent = sizeKeywords.some(keyword => normalized.includes(keyword))
  
  // Check for product-related keywords
  const hasProductIntent = productKeywords.some(keyword => normalized.includes(keyword))

  // Check if measurements are mentioned
  const hasMeasurements = /\d+\s*(cm|kg|foot|feet|inch|pound|lbs)/i.test(message)

  // Hybrid: both size and product keywords, or product search with size mention, or explicit size in product query
  const hasExplicitSize = /\b(size|sizes)\s+(s|m|l|xl)\b/i.test(message)
  if ((hasSizeIntent && hasProductIntent) || (hasProductIntent && hasMeasurements) || (hasProductIntent && hasExplicitSize)) {
    return 'hybrid'
  }

  // Size recommendation: size keywords or measurements mentioned
  if (hasSizeIntent || hasMeasurements) {
    return 'size_recommendation'
  }

  // Product search: product keywords
  if (hasProductIntent) {
    return 'product_search'
  }

  // Clarification: very short or ambiguous message
  if (isAmbiguousQuery(message)) {
    return 'clarification'
  }

  // Fallback: unable to determine
  return 'fallback'
}

/**
 * Check if slots are complete for size recommendation
 * @param {Object} slots - Collected slots
 * @returns {Object} - { complete: boolean, missing: string[] }
 */
export function checkSizeSlotsComplete(slots) {
  const required = ['height_cm', 'weight_kg', 'body_shape', 'fit_preference']
  const missing = required.filter(key => !slots[key] || slots[key] === null || slots[key] === undefined)
  
  return {
    complete: missing.length === 0,
    missing
  }
}

/**
 * Detect ambiguous queries
 * @param {string} message - User message
 * @returns {boolean} - True if query is ambiguous
 */
export function isAmbiguousQuery(message) {
  if (!message || message.length < 3) return true
  
  const normalized = message.toLowerCase().trim()
  
  // Very short messages
  if (normalized.length < 5) return true
  
  // Just greetings
  if (normalized.match(/^(hi|hello|hey|salam|assalam|hey there)$/i)) return true
  
  // Just single word product types without context
  const singleWordProductTypes = ['dress', 'kameez', 'kurta', 'top', 'jeans']
  if (singleWordProductTypes.includes(normalized)) return true
  
  return false
}

/**
 * Generate clarification questions for ambiguous product queries
 * @param {string} message - User message
 * @returns {string[]} - Array of clarification questions
 */
export function generateProductClarificationQuestions(message) {
  const normalized = message.toLowerCase().trim()
  const questions = []
  
  // Check what's missing
  const hasColor = /(pink|red|blue|green|yellow|black|white|color|colour|gulabi|laal|neela)/i.test(message)
  const hasPrice = /(under|above|between|\d+.*pkr|\d+.*rupee|price|budget)/i.test(message)
  const hasStyle = /(formal|casual|party|summer|winter|elegant|trendy)/i.test(message)
  
  if (!hasColor) {
    questions.push('Kya color pasand hai? (pink, red, blue, etc.)')
  }
  if (!hasPrice) {
    questions.push('Budget kya hai? (e.g., under 4000 PKR)')
  }
  if (!hasStyle) {
    questions.push('Kya style chahiye? (formal, casual, party)')
  }
  
  return questions.length > 0 ? questions : ['Kya aap zyada details de sakte hain?']
}

/**
 * Generate clarification question for missing slot
 * @param {string} slotName - Name of missing slot
 * @returns {string} - Clarification question
 */
export function generateClarificationQuestion(slotName) {
  const questions = {
    height_cm: 'Aapki height (cm) kya hai?',
    weight_kg: 'Weight (kg) kya hai?',
    body_shape: 'Aapki body shape kya hai? (pear, apple, hourglass, rectangle)',
    fit_preference: 'Aapko loose pasand hai ya tight? (loose, regular, tight)',
    age: 'Aapki age kya hai? (optional)'
  }

  return questions[slotName] || 'Kya aap zyada details de sakte hain?'
}

