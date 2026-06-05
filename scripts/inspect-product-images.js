#!/usr/bin/env node
/**
 * Diagnostic: count products vs. ProductImage rows and surface the URLs
 * so we know exactly why some product cards have no image.
 */
const path = require('path')
const fs = require('fs')
const { PrismaClient } = require('@prisma/client')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const prisma = new PrismaClient()
const PUBLIC_DIR = path.join(__dirname, '..', 'public')

function localFileExists(url) {
  if (typeof url !== 'string' || !url.startsWith('/')) return null
  return fs.existsSync(path.join(PUBLIC_DIR, url.replace(/^\//, '')))
}

async function main() {
  const products = await prisma.product.findMany({
    select: {
      id: true,
      title: true,
      images: { select: { id: true, url: true, displayOrder: true } },
    },
  })

  const totalProducts = products.length
  const withImages = products.filter((p) => p.images.length > 0).length
  const withoutImages = totalProducts - withImages

  console.log(`\nTotal products:          ${totalProducts}`)
  console.log(`Products WITH images:    ${withImages}`)
  console.log(`Products WITHOUT images: ${withoutImages}`)

  console.log('\n--- ProductImage URL inventory ---')
  const urls = products.flatMap((p) => p.images.map((i) => ({ pid: p.id, title: p.title, ...i })))
  for (const r of urls) {
    const status = r.url?.startsWith('http')
      ? 'http'
      : r.url?.startsWith('/')
        ? (localFileExists(r.url) ? 'local-OK' : 'local-MISSING')
        : 'other'
    console.log(`[${status}] ${r.url}  (product: "${r.title}")`)
  }

  console.log('\n--- Products WITHOUT any ProductImage row ---')
  for (const p of products.filter((p) => p.images.length === 0)) {
    console.log(`  ${p.id}  "${p.title}"`)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
