import prisma from '../db'

/**
 * URL `category` may be a Prisma category id (UUID) or a short label (e.g. "festive").
 */
export async function resolveCategoryIdForFilter(raw) {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  const uuidLike =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)
  if (uuidLike) return trimmed

  const cat = await prisma.category.findFirst({
    where: {
      OR: [
        { name: { equals: trimmed, mode: 'insensitive' } },
        { name: { contains: trimmed, mode: 'insensitive' } },
      ],
    },
  })
  return cat?.id ?? null
}
