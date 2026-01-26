import { NextResponse } from 'next/server'
import { getSession, updateSession } from '@/lib/agent/session-manager'
import { z } from 'zod'

const updateSessionSchema = z.object({
  slots_collected: z.object({
    height_cm: z.number().min(100).max(250).optional(),
    weight_kg: z.number().min(30).max(200).optional(),
    age: z.number().min(10).max(100).optional(),
    body_shape: z.enum(['pear', 'apple', 'hourglass', 'rectangle', 'unknown']).optional(),
    fit_preference: z.enum(['loose', 'regular', 'tight']).optional(),
  }).optional(),
})

/**
 * GET /api/agent/session/[id]
 * Get agent session details
 */
export async function GET(request, { params }) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Session ID is required',
          user_message: 'Session ID missing.'
        },
        { status: 400 }
      )
    }

    const session = await getSession(id)

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: 'Session not found',
          user_message: 'Session expired or not found.'
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        user_id: session.userId,
        slots_collected: session.slots_collected,
        last_intent: session.last_intent,
        created_at: session.createdAt,
        updated_at: session.updatedAt,
        expires_at: session.expiresAt,
      }
    })

  } catch (error) {
    console.error('Get session error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        user_message: 'Sorry — thoda masla aa gaya, please try again.',
        developer_log: {
          code: 'INTERNAL_ERROR',
          details: error.message
        }
      },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/agent/session/[id]
 * Update agent session
 */
export async function PUT(request, { params }) {
  try {
    const { id } = params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Session ID is required',
          user_message: 'Session ID missing.'
        },
        { status: 400 }
      )
    }

    // Validate request body
    const validationResult = updateSessionSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request format',
          user_message: 'Invalid data provided.',
          developer_log: {
            code: 'VALIDATION_ERROR',
            details: validationResult.error.errors
          }
        },
        { status: 400 }
      )
    }

    const session = await getSession(id)

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: 'Session not found',
          user_message: 'Session expired or not found.'
        },
        { status: 404 }
      )
    }

    // Update session
    const updates = {}
    if (body.slots_collected) {
      updates.slots_collected = {
        ...session.slots_collected,
        ...body.slots_collected
      }
    }

    const updatedSession = await updateSession(id, updates)

    return NextResponse.json({
      success: true,
      session: {
        id: updatedSession.id,
        slots_collected: updatedSession.slots_collected,
        updated_at: updatedSession.updatedAt
      }
    })

  } catch (error) {
    console.error('Update session error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        user_message: 'Sorry — thoda masla aa gaya, please try again.',
        developer_log: {
          code: 'INTERNAL_ERROR',
          details: error.message
        }
      },
      { status: 500 }
    )
  }
}

