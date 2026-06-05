import { NextResponse } from 'next/server'
import { z } from 'zod'
import { runLightXVirtualTryOn } from '@/lib/lightx/virtualTryOn'
import { ensureLightxReachableImageUrl } from '@/lib/lightx/uploadImageUrl'
import { parseTryOnTempImageIdFromUrl } from '@/lib/try-on/parseTempUploadId'
import prisma from '@/lib/db'

const bodySchema = z.object({
  userImageUrl: z.string().min(1, 'userImageUrl is required'),
  productImageUrl: z.string().min(1, 'productImageUrl is required'),
})

function assertPublicHttpUrl(label: string, value: string): void {
  let u: URL
  try {
    u = new URL(value)
  } catch {
    throw new Error(`${label} must be a valid absolute http(s) URL`)
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error(`${label} must use http or https`)
  }
}

// Must be >= LightX polling window (slow queues). Vercel Hobby max is 60s — use Pro or self-host for long polls.
export const maxDuration = 300

export async function POST(request: Request) {
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(json)
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    return NextResponse.json({ error: msg || 'Invalid body' }, { status: 400 })
  }

  const { userImageUrl, productImageUrl } = parsed.data

  try {
    assertPublicHttpUrl('userImageUrl', userImageUrl)
    assertPublicHttpUrl('productImageUrl', productImageUrl)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Invalid URL'
    return NextResponse.json({ error: message }, { status: 400 })
  }

  const apiKey = process.env.LIGHTX_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Missing LIGHTX_API_KEY. Add your LightX API key to the server environment (see .env.try-on.example).',
      },
      { status: 503 }
    )
  }

  const apiBase = (process.env.LIGHTX_API_BASE_URL?.trim() || 'https://api.lightxeditor.com').replace(/\/$/, '')

  let personImageUrl = userImageUrl
  let garmentImageUrl = productImageUrl
  try {
    personImageUrl = await ensureLightxReachableImageUrl({
      apiKey,
      apiBaseUrl: apiBase,
      imageUrl: userImageUrl,
    })
    garmentImageUrl = await ensureLightxReachableImageUrl({
      apiKey,
      apiBaseUrl: apiBase,
      imageUrl: productImageUrl,
    })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not prepare images for LightX'
    console.error('[try-on mirror]', e)
    return NextResponse.json({ error: message }, { status: 502 })
  }

  const maxPollMs = Math.min(
    Math.max(30_000, parseInt(process.env.LIGHTX_MAX_POLL_MS || '280000', 10) || 280_000),
    290_000
  )
  const pollIntervalMs = Math.min(
    10_000,
    Math.max(1500, parseInt(process.env.LIGHTX_POLL_INTERVAL_MS || '2000', 10) || 2000)
  )

  let imageUrl: string
  try {
    imageUrl = await runLightXVirtualTryOn({
      apiKey,
      apiBaseUrl: apiBase,
      personImageUrl,
      garmentImageUrl,
      maxPollMs,
      pollIntervalMs,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Try-on failed'
    console.error('[try-on lightx]', err)
    return NextResponse.json({ error: message }, { status: 502 })
  }

  const tempId = parseTryOnTempImageIdFromUrl(userImageUrl)
  if (tempId) {
    void prisma.tryOnTempImage.delete({ where: { id: tempId } }).catch(() => {})
  }

  return NextResponse.json({
    imageUrl,
    provider: 'lightx',
  })
}
