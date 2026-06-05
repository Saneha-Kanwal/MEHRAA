#!/usr/bin/env node
/**
 * Ensures every Product has at least one ProductImage row.
 *
 * Strategy: products without any image get assigned one of the existing
 * /uploads/products/ photos (real dresses the admin already uploaded),
 * picked deterministically from a stable hash of the product UUID so the
 * same product always gets the same image across rebuilds.
 *
 *   node scripts/seed-missing-product-images.js          # dry run
 *   node scripts/seed-missing-product-images.js --apply  # actually insert
 */
const path = require('path')
const fs = require('fs')
const { PrismaClient } = require('@prisma/client')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const prisma = new PrismaClient()
const PUBLIC_DIR = path.join(__dirname, '..', 'public')
const APPLY = process.argv.includes('--apply')

function fnv1aHash(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0
  }
  return h >>> 0
}

function isLocalUrl(u) {
  return typeof u === 'string' && u.startsWith('/uploads/')
}
function localExists(u) {
  return fs.existsSync(path.join(PUBLIC_DIR, u.replace(/^\//, '')))
}

async function main() {
  const existing = await prisma.productImage.findMany({
    select: { url: true },
  })

  const pool = Array.from(
    new Set(
      existing
        .map((r) => r.url)
        .filter((u) => isLocalUrl(u) && localExists(u))
    )
  )

  if (pool.length === 0) {
    console.error('No usable /uploads/products/* images exist on disk.')
    console.error('Upload at least one product photo via the admin panel before re-running.')
    process.exit(2)
  }

  const products = await prisma.product.findMany({
    select: { id: true, title: true, images: { select: { id: true } } },
  })

  const missing = products.filter((p) => p.images.length === 0)

  console.log(`Pool of usable local images:    ${pool.length}`)
  console.log(`Products with no image:         ${missing.length}`)
  console.log(`Products that already have one: ${products.length - missing.length}`)

  if (missing.length === 0) {
    console.log('All products already have at least one image. Nothing to do.')
    return
  }

  const plan = missing.map((p) => {
    const idx = fnv1aHash(p.id) % pool.length
    return { productId: p.id, title: p.title, url: pool[idx] }
  })

  if (!APPLY) {
    console.log('\nDry run only. Re-run with --apply to insert these rows.')
    console.log('Sample assignments:')
    for (const r of plan.slice(0, 8)) {
      console.log(`  ${r.title.padEnd(38)} -> ${r.url}`)
    }
    return
  }

  let inserted = 0
  const chunk = 100
  for (let i = 0; i < plan.length; i += chunk) {
    const slice = plan.slice(i, i + chunk)
    await prisma.productImage.createMany({
      data: slice.map((r) => ({
        productId: r.productId,
        url: r.url,
        displayOrder: 0,
      })),
      skipDuplicates: true,
    })
    inserted += slice.length
  }

  console.log(`Inserted ${inserted} ProductImage rows.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
