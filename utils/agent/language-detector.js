/**
 * Language detection utility
 * Detects if user is speaking English or Romanized Urdu
 */

// Common Urdu (Romanized) words and patterns
const urduPatterns = [
  'aap', 'aapki', 'aapka', 'mujhe', 'main', 'hain', 'hai', 'ka', 'ki', 'ke',
  'ko', 'se', 'mein', 'par', 'kya', 'kyun', 'kab', 'kaise', 'kahan', 'kis',
  'chahiye', 'chahte', 'sakti', 'sakte', 'sakta', 'hoga', 'hogi', 'honge',
  'nahi', 'nahin', 'bilkul', 'zaroor', 'shukriya', 'meherbani', 'assalam',
  'alaikum', 'gulabi', 'laal', 'neela', 'hara', 'sabz', 'peela', 'kaala',
  'safed', 'jamuni', 'narangi', 'bhoora', 'kameez', 'kurta', 'shalwar',
  'dupatta', 'lehnga', 'ghagra', 'chunni', 'chunari', 'lyna', 'lena', 'dena'
]

/**
 * Detect language from text
 * @param {string} text - User input text
 * @returns {'urdu'|'english'|'mixed'} - Detected language
 */
export function detectLanguage(text) {
  if (!text || typeof text !== 'string') return 'english'
  
  const normalized = text.toLowerCase()
  let urduWordCount = 0
  let totalWords = normalized.split(/\s+/).filter(w => w.length > 2).length
  
  // Count Urdu words
  for (const pattern of urduPatterns) {
    const regex = new RegExp(`\\b${pattern}\\b`, 'gi')
    if (regex.test(normalized)) {
      urduWordCount++
    }
  }
  
  // If more than 30% Urdu words, consider it Urdu
  const urduRatio = totalWords > 0 ? urduWordCount / totalWords : 0
  
  if (urduRatio > 0.3) {
    return 'urdu'
  } else if (urduRatio > 0.1) {
    return 'mixed'
  }
  
  return 'english'
}

/**
 * Get response template based on language
 * @param {string} language - Language code ('urdu'|'english'|'mixed')
 * @returns {Object} - Response templates
 */
export function getResponseTemplates(language) {
  const templates = {
    urdu: {
      greeting: 'Assalam-o-Alaikum! Main aapki Style & Size Assistant hoon. Main aapko size recommendations de sakti hoon ya products dhundh sakti hoon. Kaise madad kar sakti hoon?',
      noResults: 'Koi result nahi mila. Kya aap colour ya price widen karna chahengi?',
      productsFound: (count, priceInfo) => `Main ne aapke liye ${count} ${count === 1 ? 'product' : 'products'} dhundhe hain${priceInfo ? ` ${priceInfo}` : ''}.`,
      sizeRecommendation: (size, confidence) => `Recommended size: ${size} (confidence: ${Math.round(confidence * 100)}%)`,
      error: 'Sorry — thoda masla aa gaya, please try again.',
      typing: 'Typing...',
      heightQuestion: 'Aapki height (cm) kya hai?',
      weightQuestion: 'Aapka weight (kg) kya hai?',
      bodyShapeQuestion: 'Aapki body shape kya hai? (pear, apple, hourglass, rectangle)',
      fitPreferenceQuestion: 'Aapko loose fit pasand hai ya tight fit?',
      howCanHelp: 'Main aapki kaise madad kar sakti hoon? Aap size recommend karna chahte hain ya products dhundhna chahte hain?'
    },
    english: {
      greeting: 'Hello! I\'m your Style & Size Assistant. I can help with size recommendations or finding products. How can I help you?',
      noResults: 'No results found. Would you like to broaden your search by color or price?',
      productsFound: (count, priceInfo) => `Here are ${count} ${count === 1 ? 'pick' : 'picks'}${priceInfo ? ` ${priceInfo}` : ''}.`,
      sizeRecommendation: (size, confidence) => `Recommended size: ${size} (confidence: ${Math.round(confidence * 100)}%)`,
      error: 'Sorry, something went wrong. Please try again.',
      typing: 'Typing...',
      heightQuestion: 'What is your height (cm)?',
      weightQuestion: 'What is your weight (kg)?',
      bodyShapeQuestion: 'What is your body shape? (pear, apple, hourglass, rectangle)',
      fitPreferenceQuestion: 'Do you prefer loose fit or tight fit?',
      howCanHelp: 'How can I help you? Would you like size recommendations or to search for products?'
    }
  }
  
  // Default to Urdu for mixed, but can be customized
  return templates[language === 'urdu' || language === 'mixed' ? 'urdu' : 'english']
}

