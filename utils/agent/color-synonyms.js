/**
 * Color synonym mapping for natural language processing
 * Maps Urdu (Romanized) and English color names to standard color values
 */

export const colorSynonyms = {
  pink: ['pink', 'gulabi', 'gulaabi', 'gulabi'],
  red: ['red', 'laal', 'surkh', 'surkh'],
  blue: ['blue', 'neela', 'neela'],
  green: ['green', 'hara', 'sabz'],
  yellow: ['yellow', 'peela', 'zard'],
  black: ['black', 'kaala', 'siyah'],
  white: ['white', 'safed', 'safaid'],
  purple: ['purple', 'jamuni', 'jamni'],
  orange: ['orange', 'narangi', 'santri'],
  brown: ['brown', 'bhoora', 'bhura'],
  grey: ['grey', 'gray', 'surahi', 'surahi'],
  beige: ['beige', 'halka bhoora', 'cream'],
  navy: ['navy', 'gehra neela', 'dark blue'],
  maroon: ['maroon', 'gehra laal', 'dark red'],
  peach: ['peach', 'aadhi', 'peachy'],
  gold: ['gold', 'sona', 'golden'],
  silver: ['silver', 'chandi', 'silvery'],
}

/**
 * Resolve color synonym to standard color name
 * @param {string} colorInput - User input color (e.g., "gulabi", "pink")
 * @returns {string|null} - Standard color name or null if not found
 */
export function resolveColorSynonym(colorInput) {
  if (!colorInput) return null
  
  const normalized = colorInput.toLowerCase().trim()
  
  // Direct match
  if (colorSynonyms[normalized]) {
    return normalized
  }
  
  // Search in synonym arrays
  for (const [standardColor, synonyms] of Object.entries(colorSynonyms)) {
    if (synonyms.includes(normalized)) {
      return standardColor
    }
  }
  
  return null
}

/**
 * Get all synonyms for a color
 * @param {string} color - Standard color name
 * @returns {string[]} - Array of synonyms including the color itself
 */
export function getColorSynonyms(color) {
  return colorSynonyms[color] || [color]
}

