import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getOrCreateSession, updateSession } from '@/lib/agent/session-manager'
import { classifyIntent, checkSizeSlotsComplete, generateClarificationQuestion } from '@/lib/agent/intent-classifier'
import { recommendSize } from '@/lib/agent/size-recommender'
import { parseMeasurements, parseBodyShape, parseFitPreference } from '@/utils/agent/measurement-parser'
import { isAmbiguousQuery, generateProductClarificationQuestions } from '@/lib/agent/intent-classifier'
import { parseQuery } from '@/lib/agent/nlp-parser'
import { searchProducts } from '@/lib/agent/product-search'
import { detectLanguage, getResponseTemplates } from '@/utils/agent/language-detector'

// Request validation schema
const requestSchema = z.object({
  message: z.string().min(1).max(1000),
  session_id: z.string().uuid().optional().nullable(),
})

// Rate limiting (simple in-memory store - in production, use Redis)
const rateLimitStore = new Map()

function checkRateLimit(sessionId, limit = 10, windowMs = 60000) {
  const now = Date.now()
  const key = sessionId || 'anonymous'
  const record = rateLimitStore.get(key)
  
  if (!record || now - record.windowStart > windowMs) {
    rateLimitStore.set(key, { count: 1, windowStart: now })
    return { allowed: true, remaining: limit - 1 }
  }
  
  if (record.count >= limit) {
    return { allowed: false, remaining: 0 }
  }
  
  record.count++
  return { allowed: true, remaining: limit - record.count }
}

/**
 * POST /api/agent
 * Main agent endpoint - processes user messages and returns responses
 */
export async function POST(request) {
  try {
    const body = await request.json()
    
    // Validate request
    const validationResult = requestSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request format',
          user_message: 'Sorry — thoda masla aa gaya, please try again.',
          developer_log: {
            code: 'VALIDATION_ERROR',
            details: validationResult.error.errors
          }
        },
        { status: 400 }
      )
    }

    const { message, session_id } = validationResult.data

    // Rate limiting
    const rateLimit = checkRateLimit(session_id || 'anonymous', 10, 60000)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded',
          user_message: 'Aap thoda wait karein, phir try karein.',
          developer_log: {
            code: 'RATE_LIMIT_EXCEEDED'
          }
        },
        { status: 429 }
      )
    }

    // Get or create session
    // TODO: Get user_id from JWT token if authenticated
    const session = await getOrCreateSession(session_id, null)
    
    // Get current slots
    const slots = session.slots_collected || {}

    // Detect language and get response templates
    const detectedLanguage = detectLanguage(message)
    const templates = getResponseTemplates(detectedLanguage)
    
    // Store language preference in session for future responses
    const sessionLanguage = session.conversation_context?.language || detectedLanguage

    // Classify intent
    let intent = classifyIntent(message, slots)
    
    // If ambiguous query detected, override intent
    if (isAmbiguousQuery(message) && intent === 'fallback') {
      intent = 'clarification'
    }

    // Extract measurements from message
    const extractedMeasurements = parseMeasurements(message)
    const extractedBodyShape = parseBodyShape(message)
    const extractedFitPreference = parseFitPreference(message)
    
    // Update slots with extracted measurements
    const updatedSlots = {
      ...slots,
      ...Object.fromEntries(
        Object.entries(extractedMeasurements).filter(([_, value]) => value !== null)
      ),
      ...(extractedBodyShape ? { body_shape: extractedBodyShape } : {}),
      ...(extractedFitPreference ? { fit_preference: extractedFitPreference } : {})
    }

    // Check if slots are complete (needed for multiple intents)
    const slotsCheck = checkSizeSlotsComplete(updatedSlots)

    // Handle different intents
    let response = {
      success: true,
      session_id: session.id,
      intent,
      slots_collected: updatedSlots,
      size_recommendation: null,
      products: [],
      messages: [],
      pending_slots: [],
      language: detectedLanguage
    }

    if (intent === 'size_recommendation' || intent === 'hybrid') {
      
      if (!slotsCheck.complete && intent === 'size_recommendation') {
        // Ask for missing slots (only for pure size_recommendation, not hybrid)
        const missingSlot = slotsCheck.missing[0]
        response.intent = 'clarification'
        let question = generateClarificationQuestion(missingSlot)
        // Translate to English if needed
        if (detectedLanguage === 'english') {
          const englishQuestions = {
            height_cm: templates.heightQuestion,
            weight_kg: templates.weightQuestion,
            body_shape: templates.bodyShapeQuestion,
            fit_preference: templates.fitPreferenceQuestion,
            age: 'What is your age? (optional)'
          }
          question = englishQuestions[missingSlot] || question
        }
        response.messages.push({
          type: 'text',
          text: question
        })
        response.pending_slots = slotsCheck.missing
      } else if (slotsCheck.complete || intent === 'hybrid') {
        // Generate size recommendation if we have measurements, or for hybrid
        if (slotsCheck.complete) {
          try {
            const recommendation = await recommendSize(updatedSlots)
            response.size_recommendation = {
              recommended_size: recommendation.recommended_size,
              alternative_sizes: recommendation.alternative_sizes,
              confidence: recommendation.confidence,
              reason: recommendation.reason
            }
            if (intent === 'size_recommendation') {
              const sizeMsg = detectedLanguage === 'english' 
                ? `Recommended size: ${recommendation.recommended_size} (confidence: ${Math.round(recommendation.confidence * 100)}%). ${recommendation.reason}`
                : `Recommended size: ${recommendation.recommended_size} (confidence: ${Math.round(recommendation.confidence * 100)}%). ${recommendation.reason}`
              response.messages.push({
                type: 'text',
                text: sizeMsg
              })
            }
          } catch (error) {
            console.error('Size recommendation error:', error)
            if (intent === 'size_recommendation') {
              response.messages.push({
                type: 'text',
                text: 'Sorry, size recommendation temporarily unavailable. Please try again later.'
              })
            }
          }
        } else if (intent === 'hybrid') {
          // For hybrid without measurements, ask for measurements first
          const missingSlot = slotsCheck.missing[0]
          let question = generateClarificationQuestion(missingSlot)
          if (detectedLanguage === 'english') {
            const englishQuestions = {
              height_cm: templates.heightQuestion,
              weight_kg: templates.weightQuestion,
              body_shape: templates.bodyShapeQuestion,
              fit_preference: templates.fitPreferenceQuestion
            }
            question = englishQuestions[missingSlot] || question
          }
          const prefix = detectedLanguage === 'english' 
            ? 'To provide size recommendations for products, '
            : 'Products ke liye size recommendations dene ke liye, '
          response.messages.push({
            type: 'text',
            text: prefix + question.toLowerCase()
          })
          response.pending_slots = slotsCheck.missing
        }
      }
    }

    if (intent === 'product_search' || intent === 'hybrid') {
      // Parse query for product search
      const filters = parseQuery(message)
      
      try {
        const products = await searchProducts(filters, message, 6)
        
        if (products.length === 0) {
          response.messages.push({
            type: 'text',
            text: templates.noResults
          })
        } else {
          // If hybrid intent and we have measurements, add size hints to products
          if (intent === 'hybrid' && slotsCheck.complete) {
            const { generateSizeHint } = await import('@/lib/agent/size-recommender')
            for (const product of products) {
              try {
                const sizeHint = await generateSizeHint(product.id, updatedSlots)
                if (sizeHint) {
                  product.size_hint = sizeHint
                }
              } catch (error) {
                console.error(`Error generating size hint for product ${product.id}:`, error)
              }
            }
          }
          
          response.products = products
          const priceInfo = filters.price_range 
            ? (filters.price_range.max !== Infinity 
                ? `under ${filters.price_range.max}` 
                : `above ${filters.price_range.min}`) + ' PKR'
            : ''
          response.messages.push({
            type: 'text',
            text: templates.productsFound(products.length, priceInfo)
          })
          
          // Check for out of stock recommended sizes
          if (intent === 'hybrid' && slotsCheck.complete) {
            const recommendation = response.size_recommendation
            if (recommendation) {
              for (const product of products) {
                if (product.size_hint && product.stock[product.size_hint.recommended] === 0) {
                  const availableSizes = Object.entries(product.stock)
                    .filter(([_, qty]) => qty > 0)
                    .map(([size, _]) => size)
                  
                  if (availableSizes.length > 0) {
                    response.messages.push({
                      type: 'text',
                      text: `Note: ${product.name} - Size ${product.size_hint.recommended} is out of stock. Available sizes: ${availableSizes.join(', ')}.`
                    })
                  }
                }
              }
            }
          }
        }
      } catch (error) {
        console.error('Product search error:', error)
        response.messages.push({
          type: 'text',
          text: 'Sorry, product search temporarily unavailable. Please try again later.'
        })
      }
    }

    if (intent === 'clarification') {
      // Check if it's an ambiguous product query
      if (isAmbiguousQuery(message)) {
        const questions = generateProductClarificationQuestions(message)
        // Translate questions if English
        let questionText = questions.length > 0 ? questions[0] : templates.howCanHelp
        if (detectedLanguage === 'english' && questions.length > 0) {
          const englishQuestions = {
            'Kya color pasand hai? (pink, red, blue, etc.)': 'What color would you like? (pink, red, blue, etc.)',
            'Budget kya hai? (e.g., under 4000 PKR)': 'What is your budget? (e.g., under 4000 PKR)',
            'Kya style chahiye? (formal, casual, party)': 'What style do you want? (formal, casual, party)',
            'Kya aap zyada details de sakte hain?': 'Can you provide more details?'
          }
          questionText = englishQuestions[questionText] || questionText
        }
        response.messages.push({
          type: 'text',
          text: questionText || templates.howCanHelp
        })
      } else {
        response.messages.push({
          type: 'text',
          text: templates.howCanHelp
        })
      }
    }

    if (intent === 'fallback') {
      response.messages.push({
        type: 'text',
        text: templates.howCanHelp
      })
    }

    // Update session with new slots and intent
    await updateSession(session.id, {
      slots_collected: updatedSlots,
      last_intent: intent,
      conversation_context: {
        ...(session.conversation_context || {}),
        language: detectedLanguage, // Store detected language
        recent_messages: [
          ...(session.conversation_context?.recent_messages || []).slice(-4), // Keep last 4
          { role: 'user', text: message, timestamp: new Date().toISOString() },
          { role: 'assistant', text: response.messages[0]?.text || '', timestamp: new Date().toISOString() }
        ],
        intent_history: [
          ...(session.conversation_context?.intent_history || []),
          intent
        ].slice(-10) // Keep last 10 intents
      }
    })

    return NextResponse.json(response)

  } catch (error) {
    console.error('Agent API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        user_message: 'Sorry — thoda masla aa gaya, please try again.',
        developer_log: {
          code: 'INTERNAL_ERROR',
          details: error.message,
          stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }
      },
      { status: 500 }
    )
  }
}

