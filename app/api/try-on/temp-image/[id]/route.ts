import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const maxDuration = 30

export async function GET(
  _request: Request,
  context: { params: { id: string } } | { params: Promise<{ id: string }> }
) {
  const { id } = await Promise.resolve(context.params)
  if (!id || id.length > 80) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  }

  let row: { imageBytes: Buffer; contentType: string; expiresAt: Date } | null
  try {
    row = await prisma.tryOnTempImage.findUnique({
      where: { id },
      select: { imageBytes: true, contentType: true, expiresAt: true },
    })
  } catch (err) {
    console.error('[try-on temp-image]', err)
    return NextResponse.json({ error: 'Database error' }, { status: 503 })
  }

  if (!row) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (row.expiresAt.getTime() < Date.now()) {
    void prisma.tryOnTempImage.delete({ where: { id } }).catch(() => {})
    return NextResponse.json({ error: 'Expired' }, { status: 410 })
  }

  return new NextResponse(new Uint8Array(row.imageBytes), {
    status: 200,
    headers: {
      'Content-Type': row.contentType || 'image/jpeg',
      'Cache-Control': 'public, max-age=60',
    },
  })
}
