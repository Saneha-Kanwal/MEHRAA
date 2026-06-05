/** If the URL points at our temp-image route, return the row id for post-run cleanup. */
export function parseTryOnTempImageIdFromUrl(imageUrl: string): string | null {
  try {
    const u = new URL(imageUrl)
    const m = u.pathname.match(/\/api\/try-on\/temp-image\/([^/]+)\/?$/)
    return m?.[1] ?? null
  } catch {
    return null
  }
}
