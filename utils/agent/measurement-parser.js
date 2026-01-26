/**
 * Measurement parser utility
 * Extracts measurements (height, weight, etc.) from natural language text
 * Supports both metric (cm, kg) and imperial (feet/inches, pounds) units
 */

/**
 * Parse height from text (supports cm, meters, feet/inches)
 * @param {string} text - User input text
 * @returns {number|null} - Height in cm or null if not found
 */
export function parseHeight(text) {
  if (!text) return null
  
  const normalized = text.toLowerCase().trim()
  
  // Metric: "160cm", "160 cm", "1.60m", "1.6 meters"
  const cmMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:cm|centimeter|centimetre)/i)
  if (cmMatch) {
    return parseFloat(cmMatch[1])
  }
  
  const meterMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:m|meter|metre)/i)
  if (meterMatch) {
    return parseFloat(meterMatch[1]) * 100 // Convert meters to cm
  }
  
  // Imperial: "5 foot 4", "5'4\"", "5ft 4in", "5 feet 4 inches"
  const feetInchesMatch = normalized.match(/(\d+)\s*(?:foot|feet|ft|')\s*(?:and\s*)?(\d+)?\s*(?:inch|inches|in|")?/i)
  if (feetInchesMatch) {
    const feet = parseFloat(feetInchesMatch[1])
    const inches = feetInchesMatch[2] ? parseFloat(feetInchesMatch[2]) : 0
    return (feet * 30.48) + (inches * 2.54) // Convert to cm
  }
  
  // Just number (assume cm if reasonable, otherwise null)
  const numberMatch = normalized.match(/(\d+(?:\.\d+)?)/)
  if (numberMatch) {
    const value = parseFloat(numberMatch[1])
    // If between 100-250, likely cm. If 1-3, likely meters
    if (value >= 100 && value <= 250) {
      return value
    } else if (value >= 1 && value <= 3) {
      return value * 100
    }
  }
  
  return null
}

/**
 * Parse weight from text (supports kg, grams, pounds, lbs)
 * @param {string} text - User input text
 * @returns {number|null} - Weight in kg or null if not found
 */
export function parseWeight(text) {
  if (!text) return null
  
  const normalized = text.toLowerCase().trim()
  
  // Metric: "55kg", "55 kg", "55000g", "55 kilograms"
  const kgMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:kg|kilogram|kilogramme)/i)
  if (kgMatch) {
    return parseFloat(kgMatch[1])
  }
  
  const gramMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:g|gram|gramme)/i)
  if (gramMatch) {
    return parseFloat(gramMatch[1]) / 1000 // Convert grams to kg
  }
  
  // Imperial: "120 lbs", "120 pounds", "120lb"
  const poundMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:lbs?|pound|pounds)/i)
  if (poundMatch) {
    return parseFloat(poundMatch[1]) * 0.453592 // Convert pounds to kg
  }
  
  // Just number (assume kg if reasonable)
  const numberMatch = normalized.match(/(\d+(?:\.\d+)?)/)
  if (numberMatch) {
    const value = parseFloat(numberMatch[1])
    // If between 30-200, likely kg. If 60-400, likely pounds
    if (value >= 30 && value <= 200) {
      return value
    } else if (value >= 60 && value <= 400) {
      return value * 0.453592
    }
  }
  
  return null
}

/**
 * Parse age from text
 * @param {string} text - User input text
 * @returns {number|null} - Age or null if not found
 */
export function parseAge(text) {
  if (!text) return null
  
  const normalized = text.toLowerCase().trim()
  
  // "25 years", "25 years old", "age 25", "25"
  const ageMatch = normalized.match(/(\d+)\s*(?:years?|yrs?|year\s*old|age)?/i)
  if (ageMatch) {
    const age = parseInt(ageMatch[1])
    if (age >= 10 && age <= 100) {
      return age
    }
  }
  
  return null
}

/**
 * Parse body shape from text
 * @param {string} text - User input text
 * @returns {string|null} - Body shape (pear, apple, hourglass, rectangle) or null
 */
export function parseBodyShape(text) {
  if (!text) return null
  
  const normalized = text.toLowerCase().trim()
  
  const shapes = {
    pear: ['pear', 'nashpati', 'bottom heavy'],
    apple: ['apple', 'seb', 'top heavy', 'round'],
    hourglass: ['hourglass', 'sand clock', 'curvy', 'curves'],
    rectangle: ['rectangle', 'straight', 'boxy', 'athletic']
  }
  
  for (const [shape, keywords] of Object.entries(shapes)) {
    if (keywords.some(keyword => normalized.includes(keyword))) {
      return shape
    }
  }
  
  return null
}

/**
 * Parse fit preference from text
 * @param {string} text - User input text
 * @returns {string|null} - Fit preference (loose, regular, tight) or null
 */
export function parseFitPreference(text) {
  if (!text) return null
  
  const normalized = text.toLowerCase().trim()
  
  if (/(loose|baggy|comfortable|relaxed|aaraam)/i.test(normalized)) {
    return 'loose'
  }
  if (/(tight|fitted|snug|close|tightly)/i.test(normalized)) {
    return 'tight'
  }
  if (/(regular|normal|standard|usual)/i.test(normalized)) {
    return 'regular'
  }
  
  return null
}

/**
 * Extract all measurements from text
 * @param {string} text - User input text
 * @returns {Object} - Object with height_cm, weight_kg, age, or null values
 */
export function parseMeasurements(text) {
  return {
    height_cm: parseHeight(text),
    weight_kg: parseWeight(text),
    age: parseAge(text),
  }
}

/**
 * Parse price range from text
 * @param {string} text - User input text
 * @returns {Object|null} - Object with min and max price, or null
 */
export function parsePriceRange(text) {
  if (!text) return null
  
  const normalized = text.toLowerCase().trim()
  
  // "under 4000", "below 4000", "less than 4000"
  const underMatch = normalized.match(/(?:under|below|less\s*than|upto|up\s*to)\s*(\d+)/i)
  if (underMatch) {
    return { min: 0, max: parseFloat(underMatch[1]) }
  }
  
  // "above 2000", "over 2000", "more than 2000"
  const aboveMatch = normalized.match(/(?:above|over|more\s*than|greater\s*than)\s*(\d+)/i)
  if (aboveMatch) {
    return { min: parseFloat(aboveMatch[1]), max: Infinity }
  }
  
  // "between 2000 and 3500", "2000 to 3500", "2000-3500"
  const betweenMatch = normalized.match(/(?:between|from)?\s*(\d+)\s*(?:and|to|-)\s*(\d+)/i)
  if (betweenMatch) {
    return {
      min: parseFloat(betweenMatch[1]),
      max: parseFloat(betweenMatch[2])
    }
  }
  
  // Just a number (assume max price)
  const numberMatch = normalized.match(/(\d+)/)
  if (numberMatch) {
    const value = parseFloat(numberMatch[1])
    if (value > 0) {
      return { min: 0, max: value }
    }
  }
  
  return null
}

