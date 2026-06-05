const DEFAULT_BASE = 'https://api.lightxeditor.com'
const TRY_ON_PATH = '/external/api/v2/aivirtualtryon'

/** Exact string many gateways expect (no charset suffix). */
const CT_JSON = 'application/json'

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

/** Result image: https URL or data URL from LightX. */
function isResultMediaUrl(s: string): boolean {
  const t = s.trim()
  return t.startsWith('http://') || t.startsWith('https://') || t.startsWith('data:image/')
}

function pickFromCandidates(...vals: unknown[]): string | null {
  for (const v of vals) {
    if (typeof v === 'string' && isResultMediaUrl(v)) return v.trim()
    if (Array.isArray(v)) {
      for (const item of v) {
        if (typeof item === 'string' && isResultMediaUrl(item)) return item.trim()
        const deep = findMediaUrlDeep(item, 6)
        if (deep) return deep
      }
    }
    if (isRecord(v)) {
      const deep = findMediaUrlDeep(v, 6)
      if (deep) return deep
    }
  }
  return null
}

/** Walk JSON for the first image/result URL string (https or data:image). */
export function findMediaUrlDeep(value: unknown, maxDepth: number): string | null {
  if (maxDepth < 0) return null
  if (typeof value === 'string' && isResultMediaUrl(value)) return value.trim()
  if (!isRecord(value)) return null
  const preferredKeys = [
    'output',
    'outputUrl',
    'output_url',
    'imageUrl',
    'image_url',
    'resultImageUrl',
    'result_url',
    'resultUrl',
    'url',
    'image',
    'generatedImageUrl',
    'finalImage',
    'previewUrl',
    'fileUrl',
  ]
  for (const k of preferredKeys) {
    if (k in value) {
      const found = pickFromCandidates(value[k])
      if (found) return found
    }
  }
  for (const v of Object.values(value)) {
    const found = findMediaUrlDeep(v, maxDepth - 1)
    if (found) return found
  }
  return null
}

function unwrapBody(payload: unknown): Record<string, unknown> {
  if (!isRecord(payload)) return {}
  const body = payload.body
  if (isRecord(body)) return body
  return payload
}

/** Best-effort extraction of a result image URL from LightX JSON shapes. */
export function extractResultImageUrl(payload: unknown): string | null {
  if (!isRecord(payload)) return null
  const body = unwrapBody(payload)

  const direct = pickFromCandidates(
    payload.output,
    payload.imageUrl,
    payload.resultImageUrl,
    payload.url,
    body.output,
    body.imageUrl,
    body.resultImageUrl,
    body.url,
    isRecord(body.result) ? (body.result as { output?: unknown }).output : null,
    isRecord(body.result) ? (body.result as { imageUrl?: unknown }).imageUrl : null
  )
  if (direct) return direct

  return findMediaUrlDeep(payload, 12)
}

function extractOrderId(payload: unknown): string | null {
  if (!isRecord(payload)) return null
  const body = unwrapBody(payload)
  const id =
    payload.orderId ??
    payload.order_id ??
    body.orderId ??
    body.order_id ??
    body.id ??
    payload.id
  if (typeof id === 'string' && id.length > 4) return id
  return null
}

function extractFailureMessage(payload: unknown): string | null {
  if (!isRecord(payload)) return null
  const body = unwrapBody(payload)
  const msg =
    payload.message ??
    body.message ??
    payload.error ??
    body.error ??
    body.msg ??
    payload.msg
  return typeof msg === 'string' ? msg : null
}

function extractStatus(payload: unknown): string {
  if (!isRecord(payload)) return ''
  const body = unwrapBody(payload)
  const s = payload.status ?? body.status ?? body.state ?? payload.state
  if (typeof s === 'number' && Number.isFinite(s)) return String(s)
  return typeof s === 'string' ? s.toLowerCase().trim() : ''
}

/** LightX-style numeric envelope: 2000 / 200 = OK; 4xxx / 5xx-style = error (when present). */
function isLightxBusinessFailure(payload: unknown): string | null {
  if (!isRecord(payload)) return null
  const body = unwrapBody(payload)
  const code = payload.statusCode ?? body.statusCode
  if (typeof code !== 'number') return null
  if (code === 2000 || code === 200) return null
  if (code >= 4000 || (code >= 400 && code < 600)) {
    return extractFailureMessage(payload) || `LightX statusCode ${code}`
  }
  return null
}

function lightxPostHeaders(apiKey: string): Record<string, string> {
  return {
    'x-api-key': apiKey,
    Accept: 'application/json',
    'Content-Type': CT_JSON,
  }
}

export type PostJsonResult = {
  status: number
  httpOk: boolean
  json: unknown
  text: string
}

async function postJson(url: string, apiKey: string, body: Record<string, unknown>): Promise<PostJsonResult> {
  const res = await fetch(url, {
    method: 'POST',
    headers: lightxPostHeaders(apiKey),
    body: JSON.stringify(body),
    cache: 'no-store',
  })
  const text = await res.text()
  let json: unknown = {}
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    return { status: res.status, httpOk: res.ok, json: null, text }
  }
  return { status: res.status, httpOk: res.ok, json, text }
}

function isRetryableInvalidBody(r: PostJsonResult): boolean {
  if (r.status !== 400) return false
  const msg = (r.json && isRecord(r.json) ? extractFailureMessage(r.json) : null) || r.text || ''
  return /invalid\s+request\s+body|invalid\s+json|malformed|unexpected\s+token|parse\s+error|cannot\s+deserialize/i.test(
    msg
  )
}

function throwIfFatalLightxResponse(label: string, r: PostJsonResult, urlHint: string): unknown {
  if (r.json === null) {
    throw new Error(`${label} failed (${urlHint}): ${r.text.slice(0, 240)}`)
  }
  if (!r.httpOk) {
    const msg = extractFailureMessage(r.json) || r.text.slice(0, 240)
    throw new Error(msg || `${label} failed (${urlHint}) HTTP ${r.status}`)
  }
  const biz = isLightxBusinessFailure(r.json)
  if (biz) throw new Error(biz)
  return r.json
}

/** Try several JSON shapes LightX / proxies may expect. */
function buildVirtualTryOnBodies(personImageUrl: string, garmentImageUrl: string): Record<string, unknown>[] {
  return [
    { imageUrl: personImageUrl, styleImageUrl: garmentImageUrl },
    { image_url: personImageUrl, style_image_url: garmentImageUrl },
    { imageUrl: personImageUrl, styleUrl: garmentImageUrl },
    { imageUrl: personImageUrl, clothImageUrl: garmentImageUrl },
    { humanImageUrl: personImageUrl, garmentImageUrl: garmentImageUrl },
    { body: { imageUrl: personImageUrl, styleImageUrl: garmentImageUrl } },
  ]
}

async function postVirtualTryOnCreate(
  base: string,
  apiKey: string,
  personImageUrl: string,
  garmentImageUrl: string
): Promise<unknown> {
  const bodies = buildVirtualTryOnBodies(personImageUrl, garmentImageUrl)
  let lastErr: Error | null = null

  for (let i = 0; i < bodies.length; i++) {
    const r = await postJson(`${base}${TRY_ON_PATH}`, apiKey, bodies[i])
    try {
      return throwIfFatalLightxResponse('LightX try-on', r, TRY_ON_PATH)
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e))
      if (i < bodies.length - 1 && isRetryableInvalidBody(r)) {
        continue
      }
      throw lastErr
    }
  }
  throw lastErr ?? new Error('LightX try-on failed')
}

function buildOrderStatusBodies(orderId: string): Record<string, unknown>[] {
  return [
    { orderId },
    { order_id: orderId },
    { id: orderId },
    { jobId: orderId },
    { body: { orderId } },
  ]
}

/**
 * POST-only order status (GET + Content-Type: application/json breaks some gateways
 * with "Invalid request body").
 */
async function fetchOrderStatusOnce(
  base: string,
  apiKey: string,
  path: string,
  orderId: string
): Promise<unknown> {
  const bodies = buildOrderStatusBodies(orderId)
  let lastErr: Error | null = null

  for (let i = 0; i < bodies.length; i++) {
    const r = await postJson(`${base}${path}`, apiKey, bodies[i])
    try {
      return throwIfFatalLightxResponse('LightX order-status', r, path)
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e))
      if (i < bodies.length - 1 && isRetryableInvalidBody(r)) {
        continue
      }
      throw lastErr
    }
  }
  throw lastErr ?? new Error('LightX order-status failed')
}

async function fetchOrderStatus(base: string, apiKey: string, orderId: string): Promise<unknown> {
  const paths = ['/external/api/v1/order-status', '/external/api/v2/order-status']
  let lastErr: Error | null = null

  for (const path of paths) {
    try {
      return await fetchOrderStatusOnce(base, apiKey, path, orderId)
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e))
    }
  }
  throw lastErr ?? new Error('LightX order-status failed')
}

const TERMINAL_FAIL = new Set(['failed', 'error', 'cancelled', 'canceled', 'rejected', 'failure'])
const TERMINAL_OK_HINT = new Set(['active', 'completed', 'complete', 'success', 'done', 'ready', 'finished', 'succeeded'])

function isLikelyStillProcessing(status: string): boolean {
  if (!status) return true
  if (TERMINAL_FAIL.has(status)) return false
  if (TERMINAL_OK_HINT.has(status)) return false
  return ['init', 'pending', 'processing', 'queued', 'queue', 'in_progress', 'in-progress', 'submitted', 'waiting', 'started', 'generating', 'running'].includes(status)
}

export type LightXVirtualTryOnOptions = {
  apiKey: string
  personImageUrl: string
  garmentImageUrl: string
  apiBaseUrl?: string
  maxPollMs?: number
  pollIntervalMs?: number
}

/**
 * Calls LightX AI Virtual Try-On, then polls order-status when an orderId is returned.
 */
export async function runLightXVirtualTryOn(opts: LightXVirtualTryOnOptions): Promise<string> {
  const base = (opts.apiBaseUrl || DEFAULT_BASE).replace(/\/$/, '')
  const apiKey = opts.apiKey.trim()
  if (!apiKey) throw new Error('Missing LightX API key')

  const initial = (await postVirtualTryOnCreate(base, apiKey, opts.personImageUrl, opts.garmentImageUrl)) as unknown

  const immediate = extractResultImageUrl(initial)
  if (immediate) return immediate

  const orderId = extractOrderId(initial)
  if (!orderId) {
    const snippet = JSON.stringify(initial).slice(0, 500)
    throw new Error(`LightX try-on returned no image URL or orderId. Raw: ${snippet}`)
  }

  const maxPollMs = opts.maxPollMs ?? 300_000
  const interval = opts.pollIntervalMs ?? 2000
  const deadline = Date.now() + maxPollMs
  let lastSnapshot = ''

  while (Date.now() < deadline) {
    await sleep(interval)
    const st = await fetchOrderStatus(base, apiKey, orderId)
    lastSnapshot = JSON.stringify(st).slice(0, 800)

    const url = extractResultImageUrl(st)
    if (url) return url

    const status = extractStatus(st)
    if (TERMINAL_FAIL.has(status)) {
      throw new Error(extractFailureMessage(st) || `LightX generation failed (status: ${status})`)
    }

    if (!isLikelyStillProcessing(status) && !url) {
      throw new Error(
        `LightX returned status "${status || 'unknown'}" but no image URL. Last response: ${lastSnapshot}`
      )
    }
  }

  throw new Error(
    `LightX try-on timed out after ${Math.round(maxPollMs / 1000)}s (orderId: ${orderId.slice(0, 8)}…). Last status payload: ${lastSnapshot || '(none)'}`
  )
}
