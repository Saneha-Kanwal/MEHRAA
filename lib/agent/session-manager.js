import prisma from '@/lib/db'

/**
 * Create a new agent session
 * @param {Object} options - Session options
 * @param {string} options.userId - Optional user ID for authenticated users
 * @param {Object} options.slots_collected - Initial slots (default: {})
 * @returns {Promise<Object>} - Created session
 */
export async function createSession({ userId = null, slots_collected = {} } = {}) {
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 24) // 24 hours from now

  const session = await prisma.agentSession.create({
    data: {
      userId,
      slots_collected,
      conversation_context: {
        recent_messages: [],
        intent_history: [],
      },
      expiresAt,
    },
  })

  return session
}

/**
 * Get an agent session by ID
 * @param {string} sessionId - Session ID
 * @returns {Promise<Object|null>} - Session or null if not found/expired
 */
export async function getSession(sessionId) {
  if (!sessionId) return null

  // Lazy cleanup of expired sessions (runs occasionally)
  if (Math.random() < 0.1) { // 10% chance to cleanup
    lazyCleanupExpiredSessions()
  }

  const session = await prisma.agentSession.findUnique({
    where: { id: sessionId },
  })

  // Check if session is expired
  if (session && new Date(session.expiresAt) < new Date()) {
    // Delete expired session
    await prisma.agentSession.delete({ where: { id: sessionId } }).catch(() => {
      // Ignore errors if session already deleted
    })
    return null
  }

  return session
}

/**
 * Update an agent session
 * @param {string} sessionId - Session ID
 * @param {Object} updates - Fields to update
 * @param {Object} updates.slots_collected - Updated slots
 * @param {Object} updates.conversation_context - Updated conversation context
 * @param {string} updates.last_intent - Last detected intent
 * @returns {Promise<Object>} - Updated session
 */
export async function updateSession(sessionId, updates) {
  if (!sessionId) {
    throw new Error('Session ID is required')
  }

  const session = await prisma.agentSession.update({
    where: { id: sessionId },
    data: {
      ...updates,
      updatedAt: new Date(),
    },
  })

  return session
}

/**
 * Cleanup expired sessions
 * @returns {Promise<number>} - Number of deleted sessions
 */
export async function cleanupExpiredSessions() {
  const now = new Date()
  
  const result = await prisma.agentSession.deleteMany({
    where: {
      expiresAt: {
        lt: now,
      },
    },
  })

  return result.count
}

/**
 * Cleanup expired sessions on session access (lazy cleanup)
 * This is called automatically when getting sessions
 */
export async function lazyCleanupExpiredSessions() {
  // Only cleanup if it's been more than 1 hour since last cleanup
  // In production, use a proper job scheduler
  try {
    await cleanupExpiredSessions()
  } catch (error) {
    console.error('Error cleaning up expired sessions:', error)
    // Don't throw - cleanup is not critical
  }
}

/**
 * Get or create session (helper function)
 * @param {string|null} sessionId - Existing session ID or null
 * @param {string|null} userId - Optional user ID
 * @returns {Promise<Object>} - Session object
 */
export async function getOrCreateSession(sessionId, userId = null) {
  if (sessionId) {
    const session = await getSession(sessionId)
    if (session) {
      return session
    }
  }

  // Create new session
  return await createSession({ userId })
}

