#!/usr/bin/env node
/**
 * Removes ProductImage rows whose `url` points at a file that doesn't exist
 * locally under public/uploads (404s in dev) or at the deprecated
 * source.unsplash.com endpoint (which also 404s).
 *
 * After cleanup, the frontend `ProductCard` automatically falls back to
 * `getUniqueProductImage()` which produces valid images.unsplash.com URLs.
 *
 *   node scripts/cleanup-broken-product-images.js          # dry run
 *   node scripts/cleanup-broken-product-images.js --apply  # actually delete
 */
const path = require('path')
const fs = require('fs')
const { PrismaClient } = require('@prisma/client')

require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const prisma = new PrismaClient()
const PUBLIC_DIR = path.join(__dirname, '..', 'public')
const APPLY = process.argv.includes('--apply')

function isLocalUploadUrl(url) {
  return typeof url === 'string' && url.startsWith('/uploads/')
}

function isDeprecatedSourceUnsplash(url) {
  return typeof url === 'string' && url.includes('source.unsplash.com')
}

function localFileExists(url) {
  const rel = url.replace(/^\//, '')
  return fs.existsSync(path.join(PUBLIC_DIR, rel))
}

async function main() {
  const all = await prisma.productImage.findMany({
    select: { id: true, url: true, productId: true },
  })

  const broken = []
  for (const img of all) {
    if (!img.url || typeof img.url !== 'string') {
      broken.push({ ...img, reason: 'empty-url' })
      continue
    }
    if (isDeprecatedSourceUnsplash(img.url)) {
      broken.push({ ...img, reason: 'deprecated-source.unsplash.com' })
      continue
    }
    if (isLocalUploadUrl(img.url) && !localFileExists(img.url)) {
      broken.push({ ...img, reason: 'missing-local-file' })
    }
  }

  const byReason = broken.reduce((acc, b) => {
    acc[b.reason] = (acc[b.reason] || 0) + 1
    return acc
  }, {})

  console.log(`Total ProductImage rows:     ${all.length}`)
  console.log(`Broken rows to remove:       ${broken.length}`)
  for (const [reason, count] of Object.entries(byReason)) {
    console.log(`  - ${reason}: ${count}`)
  }

  if (broken.length === 0) {
    console.log('Nothing to clean up.')
    return
  }

  if (!APPLY) {
    console.log('\nDry run only. Re-run with --apply to actually delete these rows.')
    console.log('Sample of rows that would be removed:')
    for (const b of broken.slice(0, 5)) {
      console.log(`  [${b.reason}] ${b.url}`)
    }
    return
  }

  const ids = broken.map((b) => b.id)
  const chunkSize = 500
  let deleted = 0
  for (let i = 0; i < ids.length; i += chunkSize) {
    const slice = ids.slice(i, i + chunkSize)
    const res = await prisma.productImage.deleteMany({
      where: { id: { in: slice } },
    })
    deleted += res.count
  }
  console.log(`Deleted ${deleted} broken ProductImage rows.`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
