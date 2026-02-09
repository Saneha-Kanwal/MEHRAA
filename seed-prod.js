#!/usr/bin/env node
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

// Use public Railway URL for seeding
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:AbiffWgGFEZtSfZCGRrBCSWjmSuAICTz@switchback.proxy.rlwy.net:39749/railway'
    }
  }
})

async function main() {
  console.log('Starting seed...')

  // Get admin credentials
  const adminEmail = 'admin@example.com'
  const adminPassword = 'admin123!'

  console.log(`Creating admin account with email: ${adminEmail}`)

  try {
    // Create Categories
    const summerCategory = await prisma.category.upsert({
      where: { name: 'Summer Collection' },
      update: {},
      create: {
        name: 'Summer Collection',
        description: 'Light and breezy summer clothing perfect for warm weather',
      },
    })
    console.log('✅ Summer Collection category created')

    const winterCategory = await prisma.category.upsert({
      where: { name: 'Winter Collection' },
      update: {},
      create: {
        name: 'Winter Collection',
        description: 'Warm and cozy winter clothing for cold weather',
      },
    })
    console.log('✅ Winter Collection category created')

    const casualCategory = await prisma.category.upsert({
      where: { name: 'Casual Wear' },
      update: {},
      create: {
        name: 'Casual Wear',
        description: 'Everyday casual clothing for comfort and style',
      },
    })
    console.log('✅ Casual Wear category created')

    // Create Admin
    const hashedPassword = await bcrypt.hash(adminPassword, 12)
    const admin = await prisma.admin.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        password: hashedPassword,
      },
    })
    console.log(`✅ Admin user created: ${admin.email}`)

    console.log('✅ Database seeding complete!')
  } catch (error) {
    console.error('❌ Error during seed:', error.message)
    process.exit(1)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
