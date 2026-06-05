import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const maxDuration = 60

const MAX_BYTES = 5 * 1024 * 1024
const TTL_MS = 30 * 60 * 1000

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp'])

export async function POST(request: Request) {
  let origin: string
  try {
    const u = new URL(request.url)
    origin = (process.env.NEXT_PUBLIC_BASE_URL ?? u.origin).replace(/\/$/, '')
  } catch {
    return NextResponse.json({ error: 'Invalid request URL' }, { status: 400 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Expected multipart form data' }, { status: 400 })
  }

  const file = form.get('file')
  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: 'Missing file field (image/jpeg, png, or webp)' }, { status: 400 })
  }

  const type = file.type || 'application/octet-stream'
  if (!ALLOWED.has(type)) {
    return NextResponse.json({ error: 'Only JPEG, PNG, or WebP images are allowed' }, { status: 400 })
  }

  const buf = Buffer.from(await file.arrayBuffer())
  if (buf.length === 0) {
    return NextResponse.json({ error: 'Empty file' }, { status: 400 })
  }
  if (buf.length > MAX_BYTES) {
    return NextResponse.json({ error: 'Image must be 5 MB or smaller' }, { status: 400 })
  }

  const expiresAt = new Date(Date.now() + TTL_MS)

  try {
    await prisma.tryOnTempImage.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    })
  } catch {
    /* ignore cleanup errors */
  }

  let id: string
  try {
    const row = await prisma.tryOnTempImage.create({
      data: {
        imageBytes: buf,
        contentType: type,
        expiresAt,
      },
    })
    id = row.id
  } catch (err) {
    console.error('[try-on upload]', err)
    return NextResponse.json(
      {
        error:
          'Could not store upload. Apply the Prisma migration for TryOnTempImage (see db/prisma/migrations) and run prisma generate.',
      },
      { status: 503 }
    )
  }

  const imageUrl = `${origin}/api/try-on/temp-image/${id}`
  return NextResponse.json({ imageUrl, expiresAt: expiresAt.toISOString() })
}
