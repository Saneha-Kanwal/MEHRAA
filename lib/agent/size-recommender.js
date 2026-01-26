import prisma from '@/lib/db'

/**
 * Size recommendation service
 * Recommends clothing sizes based on user measurements and size charts
 */

/**
 * Calculate match score for a measurement against a range
 * @param {number} measurement - User measurement value
 * @param {Object} range - { min, max } range from size chart
 * @param {number} tolerance - Tolerance for boundary cases (default: 5% of range)
 * @returns {Object} - { score: number (0-1), isBoundary: boolean }
 */
function calculateMatchScore(measurement, range, tolerance = null) {
  if (!range || typeof range.min !== 'number' || typeof range.max !== 'number') {
    return { score: 0, isBoundary: false }
  }

  const rangeSize = range.max - range.min
  const defaultTolerance = tolerance || (rangeSize * 0.05) // 5% of range

  // Perfect match: within range
  if (measurement >= range.min && measurement <= range.max) {
    const distanceFromCenter = Math.abs(measurement - (range.min + rangeSize / 2))
    const isBoundary = distanceFromCenter > (rangeSize / 2 - defaultTolerance)
    return { score: 1, isBoundary }
  }

  // Outside range: calculate proximity score
  let distance
  if (measurement < range.min) {
    distance = range.min - measurement
  } else {
    distance = measurement - range.max
  }

  // Score decreases with distance, clamped to 0-1
  const score = Math.max(0, 1 - (distance / (rangeSize + defaultTolerance)))
  const isBoundary = distance <= defaultTolerance

  return { score, isBoundary }
}

/**
 * Recommend size based on measurements
 * @param {Object} measurements - User measurements
 * @param {number} measurements.height_cm - Height in cm
 * @param {number} measurements.weight_kg - Weight in kg
 * @param {string} measurements.body_shape - Body shape (pear, apple, hourglass, rectangle)
 * @param {string} measurements.fit_preference - Fit preference (loose, regular, tight)
 * @param {string} product_type - Product type (kameez, kurta, dress, etc.)
 * @returns {Promise<Object>} - Size recommendation with confidence and reasoning
 */
export async function recommendSize(measurements, product_type = null) {
  const { height_cm, weight_kg, body_shape, fit_preference = 'regular' } = measurements

  if (!height_cm || !weight_kg) {
    throw new Error('Height and weight are required for size recommendation')
  }

  // Estimate chest/waist/hip from height and weight if not provided
  // These are rough estimates - in production, you'd want more accurate formulas
  const estimatedChest = estimateChestFromHeightWeight(height_cm, weight_kg, body_shape)
  const estimatedWaist = estimateWaistFromHeightWeight(height_cm, weight_kg, body_shape)
  const estimatedHip = estimateHipFromHeightWeight(height_cm, weight_kg, body_shape)

  // Fetch size charts for the product type (or default)
  const sizeCharts = await fetchSizeCharts(product_type)

  if (!sizeCharts || sizeCharts.length === 0) {
    throw new Error(`No size charts available for product type: ${product_type || 'default'}`)
  }

  // Calculate match scores for each size
  const sizeScores = sizeCharts.map(chart => {
    const ranges = chart.measurement_ranges
    const chestScore = calculateMatchScore(estimatedChest, ranges.chest_cm)
    const waistScore = calculateMatchScore(estimatedWaist, ranges.waist_cm)
    const hipScore = calculateMatchScore(estimatedHip, ranges.hip_cm)

    // Average score across all measurements
    const avgScore = (chestScore.score + waistScore.score + hipScore.score) / 3
    
    // Check if any measurement is near boundary
    const isBoundary = chestScore.isBoundary || waistScore.isBoundary || hipScore.isBoundary

    // Apply fit preference adjustment
    let adjustedScore = avgScore
    if (fit_preference === 'loose') {
      adjustedScore += 0.1 // Prefer larger size
    } else if (fit_preference === 'tight') {
      adjustedScore -= 0.1 // Prefer smaller size
    }
    adjustedScore = Math.max(0, Math.min(1, adjustedScore)) // Clamp to 0-1

    return {
      size: chart.size_label,
      score: adjustedScore,
      confidence: adjustedScore,
      isBoundary,
      chestScore: chestScore.score,
      waistScore: waistScore.score,
      hipScore: hipScore.score,
      chart
    }
  })

  // Sort by score descending
  sizeScores.sort((a, b) => b.score - a.score)

  const topSize = sizeScores[0]
  const secondSize = sizeScores[1]

  // Determine alternative sizes (if boundary case or second best is close)
  const alternativeSizes = []
  if (topSize.isBoundary && secondSize && secondSize.score > 0.7) {
    alternativeSizes.push(secondSize.size)
  }

  // Generate reasoning
  const reason = generateReasoning(topSize, estimatedChest, estimatedWaist, estimatedHip, fit_preference)

  return {
    recommended_size: topSize.size,
    alternative_sizes: alternativeSizes,
    confidence: Math.round(topSize.confidence * 100) / 100, // Round to 2 decimals
    reason,
    is_boundary_case: topSize.isBoundary,
    measurements_used: {
      chest_cm: estimatedChest,
      waist_cm: estimatedWaist,
      hip_cm: estimatedHip
    }
  }
}

/**
 * Fetch size charts for product type
 * @param {string} product_type - Product type (kameez, kurta, dress, etc.)
 * @returns {Promise<Array>} - Array of size charts
 */
async function fetchSizeCharts(product_type) {
  const where = {
    is_default: true,
    ...(product_type ? { product_type } : {})
  }

  const charts = await prisma.sizeChart.findMany({
    where,
    orderBy: [
      { size_label: 'asc' }
    ]
  })

  return charts
}

/**
 * Estimate chest measurement from height and weight
 * Rough estimation - in production, use more accurate formulas
 */
function estimateChestFromHeightWeight(height_cm, weight_kg, body_shape) {
  // Base estimation: BMI-based approximation
  const bmi = weight_kg / Math.pow(height_cm / 100, 2)
  
  // Adjust based on body shape
  let multiplier = 1.0
  if (body_shape === 'apple') multiplier = 1.1 // Larger chest
  if (body_shape === 'pear') multiplier = 0.95 // Smaller chest
  if (body_shape === 'hourglass') multiplier = 1.05 // Slightly larger
  
  // Rough formula: base chest = height * 0.5 + weight * 0.3
  return Math.round((height_cm * 0.5 + weight_kg * 0.3) * multiplier)
}

/**
 * Estimate waist measurement from height and weight
 */
function estimateWaistFromHeightWeight(height_cm, weight_kg, body_shape) {
  const bmi = weight_kg / Math.pow(height_cm / 100, 2)
  
  let multiplier = 1.0
  if (body_shape === 'apple') multiplier = 1.15 // Larger waist
  if (body_shape === 'pear') multiplier = 0.9 // Smaller waist
  if (body_shape === 'hourglass') multiplier = 0.85 // Smaller waist
  
  return Math.round((height_cm * 0.4 + weight_kg * 0.25) * multiplier)
}

/**
 * Estimate hip measurement from height and weight
 */
function estimateHipFromHeightWeight(height_cm, weight_kg, body_shape) {
  const bmi = weight_kg / Math.pow(height_cm / 100, 2)
  
  let multiplier = 1.0
  if (body_shape === 'pear') multiplier = 1.1 // Larger hips
  if (body_shape === 'apple') multiplier = 0.95 // Smaller hips
  if (body_shape === 'hourglass') multiplier = 1.05 // Larger hips
  
  return Math.round((height_cm * 0.5 + weight_kg * 0.35) * multiplier)
}

/**
 * Generate human-readable reasoning for size recommendation
 */
function generateReasoning(sizeScore, chest, waist, hip, fit_preference) {
  const ranges = sizeScore.chart.measurement_ranges
  const size = sizeScore.size
  
  let reason = `Chest ${chest}cm `
  
  if (ranges.chest_cm) {
    if (chest >= ranges.chest_cm.min && chest <= ranges.chest_cm.max) {
      reason += `matches ${size} (range ${ranges.chest_cm.min}–${ranges.chest_cm.max}). `
    } else if (chest < ranges.chest_cm.min) {
      reason += `slightly below ${size} range. `
    } else {
      reason += `slightly above ${size} range. `
    }
  }
  
  if (ranges.waist_cm) {
    if (waist >= ranges.waist_cm.min && waist <= ranges.waist_cm.max) {
      reason += `Waist ${waist}cm inside ${size}. `
    }
  }
  
  if (sizeScore.isBoundary) {
    reason += `Near upper boundary. `
  }
  
  if (fit_preference === 'loose') {
    reason += `Considering loose fit preference.`
  } else if (fit_preference === 'tight') {
    reason += `Considering tight fit preference.`
  }
  
  return reason.trim()
}

/**
 * Generate size hint for a specific product
 * @param {string} productId - Product ID
 * @param {Object} measurements - User measurements
 * @returns {Promise<Object|null>} - Size hint with recommended size and confidence
 */
export async function generateSizeHint(productId, measurements) {
  try {
    // Get product to determine product type
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { category: true }
    })

    if (!product) {
      return null
    }

    // Map category to product type (simplified - you might want a better mapping)
    // Try to infer from title/description first
    const titleLower = product.title.toLowerCase()
    let productType = 'dress' // default
    
    if (titleLower.includes('kameez') || titleLower.includes('shalwar')) {
      productType = 'kameez'
    } else if (titleLower.includes('kurta') || titleLower.includes('kurti')) {
      productType = 'kurta'
    } else if (titleLower.includes('dress') || titleLower.includes('frock')) {
      productType = 'dress'
    } else if (titleLower.includes('top') || titleLower.includes('blouse')) {
      productType = 'top'
    }
    
    const recommendation = await recommendSize(measurements, productType)
    
    const chestRange = recommendation.measurements_used.chest_cm
    const rangeSize = 4 // Approximate range
    
    return {
      recommended: recommendation.recommended_size,
      confidence: recommendation.confidence,
      note: `fits chest ${chestRange}–${chestRange + rangeSize}cm`
    }
  } catch (error) {
    console.error(`Error generating size hint for product ${productId}:`, error)
    return null
  }
}

