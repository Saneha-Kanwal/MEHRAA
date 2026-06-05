/**
 * Mirrors images to LightX storage when URLs are not reachable from LightX (localhost, LAN, etc.).
 * @see POST /external/api/v2/uploadImageUrl + PUT uploadImage — LightX AI Outfit / try-on docs.
 */

const UPLOAD_INIT_PATH = '/external/api/v2/uploadImageUrl'
const CT_JSON = 'application/json'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function pickHttpUrl(...vals: unknown[]): string | null {
  for (const v of vals) {
    if (typeof v === 'string') {
      const t = v.trim()
      if (t.startsWith('http://') || t.startsWith('https://')) return t
    }
  }
  return null
}

/** When imageUrl is omitted until after PUT, collect https URLs from the init response (excluding the PUT presign URL). */
function pickResultImageUrlAfterUpload(json: unknown, putUrl: string): string | null {
  const urls: string[] = []
  function walk(o: unknown, d: number) {
    if (d < 0) return
    if (typeof o === 'string' && /^https?:\/\//.test(o)) urls.push(o)
    if (isRecord(o)) Object.values(o).forEach((v) => walk(v, d - 1))
    if (Array.isArray(o)) o.forEach((v) => walk(v, d - 1))
  }
  walk(json, 10)
  const unique = [...new Set(urls)].filter((u) => u !== putUrl)
  const preferred = unique.find((u) => /lightx|lxcdn|cloudfront|cdn/i.test(u))
  return preferred || unique[0] || null
}

function extractUploadPayload(json: unknown): { putUrl: string | null; resultUrl: string | null } {
  if (!isRecord(json)) return { putUrl: null, resultUrl: null }
  const root = json
  const inner = isRecord(json.body) ? json.body : json

  const putUrl = pickHttpUrl(
    root.uploadImage,
    root.upload_image,
    inner.uploadImage,
    inner.upload_image,
    inner.uploadUrl,
    inner.upload_url
  )
  const resultUrl = pickHttpUrl(
    root.imageUrl,
    root.image_url,
    inner.imageUrl,
    inner.image_url,
    inner.resultImageUrl
  )
  return { putUrl, resultUrl }
}

function normalizeImageContentType(raw: string | undefined, fallback: string): string {
  const c = (raw || '').split(';')[0].trim().toLowerCase()
  if (c === 'image/png' || c === 'image/webp' || c === 'image/jpeg' || c === 'image/jpg') {
    return c === 'image/jpg' ? 'image/jpeg' : c
  }
  return fallback
}

export async function fetchImageAsBuffer(imageUrl: string): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await fetch(imageUrl, { cache: 'no-store' })
  if (!res.ok) {
    throw new Error(`Could not download image (${res.status}): ${imageUrl.slice(0, 120)}`)
  }
  const headerCt = res.headers.get('content-type') || undefined
  const buffer = Buffer.from(await res.arrayBuffer())
  const contentType = normalizeImageContentType(headerCt, 'image/jpeg')
  return { buffer, contentType }
}

/** Hosts LightX servers cannot reach — mirror via uploadImageUrl + PUT. */
export function imageUrlNeedsLightxMirror(imageUrl: string): boolean {
  try {
    const u = new URL(imageUrl)
    const h = u.hostname.toLowerCase()
    if (h === 'localhost' || h === '127.0.0.1' || h === '::1') return true
    if (h.endsWith('.local')) return true
    if (/^10\.\d+\.\d+\.\d+$/.test(h)) return true
    if (/^192\.168\.\d+\.\d+$/.test(h)) return true
    if (/^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(h)) return true
    return false
  } catch {
    return true
  }
}

async function postJsonUploadInit(
  base: string,
  apiKey: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; status: number; json: unknown; text: string }> {
  const res = await fetch(`${base}${UPLOAD_INIT_PATH}`, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      Accept: 'application/json',
      'Content-Type': CT_JSON,
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  })
  const text = await res.text()
  let json: unknown = {}
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    return { ok: false, status: res.status, json: null, text }
  }
  return { ok: res.ok, status: res.status, json, text }
}

function isRetryableUpload400(status: number, json: unknown, text: string): boolean {
  if (status !== 400) return false
  const msg =
    (isRecord(json) && typeof json.message === 'string' && json.message) ||
    (isRecord(json) && isRecord(json.body) && typeof json.body.message === 'string' && json.body.message) ||
    text
  return /invalid\s+request\s+body|invalid\s+json|malformed|unexpected\s+token|parse\s+error|cannot\s+deserialize/i.test(
    String(msg)
  )
}

/**
 * Upload bytes to LightX and return the public imageUrl to pass into aivirtualtryon.
 */
export async function uploadBytesToLightX(opts: {
  apiKey: string
  apiBaseUrl: string
  buffer: Buffer
  contentType: string
}): Promise<string> {
  const base = opts.apiBaseUrl.replace(/\/$/, '')
  const size = opts.buffer.length
  const contentType = normalizeImageContentType(opts.contentType, 'image/jpeg')

  const bodyVariants: Record<string, unknown>[] = [
    { uploadType: 'imageUrl', size, contentType },
    { upload_type: 'imageUrl', size, content_type: contentType },
  ]

  let lastErr: Error | null = null
  for (let i = 0; i < bodyVariants.length; i++) {
    const r = await postJsonUploadInit(base, opts.apiKey, bodyVariants[i])
    if (!r.ok || r.json === null) {
      const msg = isRecord(r.json) && typeof r.json.message === 'string' ? r.json.message : r.text.slice(0, 200)
      lastErr = new Error(msg || `LightX uploadImageUrl failed HTTP ${r.status}`)
      if (i < bodyVariants.length - 1 && isRetryableUpload400(r.status, r.json, r.text)) continue
      throw lastErr
    }

    const code = isRecord(r.json) ? r.json.statusCode : undefined
    if (typeof code === 'number' && code !== 2000 && code !== 200) {
      const msg =
        (isRecord(r.json) && typeof r.json.message === 'string' && r.json.message) || `LightX statusCode ${code}`
      lastErr = new Error(msg)
      if (i < bodyVariants.length - 1 && isRetryableUpload400(r.status, r.json, r.text)) continue
      throw lastErr
    }

    const { putUrl, resultUrl } = extractUploadPayload(r.json)
    if (!putUrl) {
      lastErr = new Error(`LightX uploadImageUrl missing uploadImage URL: ${JSON.stringify(r.json).slice(0, 400)}`)
      if (i < bodyVariants.length - 1 && isRetryableUpload400(r.status, r.json, r.text)) continue
      throw lastErr
    }

    const putRes = await fetch(putUrl, {
      method: 'PUT',
      headers: { 'Content-Type': contentType },
      body: new Uint8Array(opts.buffer),
      cache: 'no-store',
    })
    if (!putRes.ok) {
      const t = await putRes.text().catch(() => '')
      throw new Error(`LightX image PUT failed (${putRes.status}): ${t.slice(0, 160)}`)
    }

    if (resultUrl) return resultUrl
    const fallback = pickResultImageUrlAfterUpload(r.json, putUrl)
    if (fallback) return fallback
    throw new Error(`LightX upload completed but no imageUrl was found in response: ${JSON.stringify(r.json).slice(0, 500)}`)
  }
  throw lastErr ?? new Error('LightX uploadImageUrl failed')
}

/**
 * If the URL is only reachable from your network, fetch server-side and upload to LightX; otherwise return as-is.
 */
export async function ensureLightxReachableImageUrl(opts: {
  apiKey: string
  apiBaseUrl: string
  imageUrl: string
}): Promise<string> {
  if (!imageUrlNeedsLightxMirror(opts.imageUrl)) return opts.imageUrl
  const { buffer, contentType } = await fetchImageAsBuffer(opts.imageUrl)
  return uploadBytesToLightX({
    apiKey: opts.apiKey,
    apiBaseUrl: opts.apiBaseUrl,
    buffer,
    contentType,
  })
}
