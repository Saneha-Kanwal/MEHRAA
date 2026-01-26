const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Get admin credentials from environment variables
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminEmail || !adminPassword || adminEmail.trim() === '' || adminPassword.trim() === '') {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env file')
    console.error('Please add these lines to your .env file:')
    console.error('ADMIN_EMAIL=your-admin-email@example.com')
    console.error('ADMIN_PASSWORD=your-secure-password')
    process.exit(1)
  }

  console.log(`Creating admin account with email: ${adminEmail}`)

  // Create Categories
  const summerCategory = await prisma.category.upsert({
    where: { name: 'Summer Collection' },
    update: {},
    create: {
      name: 'Summer Collection',
      description: 'Light and breezy summer clothing perfect for warm weather',
    },
  })

  const winterCategory = await prisma.category.upsert({
    where: { name: 'Winter Collection' },
    update: {},
    create: {
      name: 'Winter Collection',
      description: 'Warm and cozy winter clothing to keep you comfortable',
    },
  })

  console.log('Categories created:', { summerCategory, winterCategory })

  // Create Admin User with credentials from .env
  const hashedPassword = await bcrypt.hash(adminPassword, 12)
  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {
      // Update password if it has changed (re-hash the password from .env)
      password: hashedPassword,
    },
    create: {
      email: adminEmail,
      password: hashedPassword,
    },
  })

  console.log('Admin user created/updated:', admin.email)

  // Create Default Shipping Charge
  const shippingCharge = await prisma.shippingCharge.upsert({
    where: { id: 'default-shipping' },
    update: {},
    create: {
      id: 'default-shipping',
      amount: 500.0,
      isActive: true,
    },
  })

  console.log('Shipping charge created:', shippingCharge)

  /**
   * ============================================================================
   * PRODUCT GENERATION
   * ============================================================================
   * 
   * Generate 200 products with diverse names, prices, and variations
   * Products are distributed between Summer and Winter collections
   */
  
  // Product type templates for generating diverse product names
  const productTypes = [
    'Dress', 'Kameez', 'Kurta', 'Shalwar Kameez', '2-Piece Set', '3-Piece Set',
    'Frock', 'Anarkali', 'Palazzo Suit', 'Lehenga', 'Gharara', 'Top', 'Blouse'
  ]
  
  // Style adjectives for product names
  const styleAdjectives = [
    'Elegant', 'Stylish', 'Beautiful', 'Traditional', 'Modern', 'Classic',
    'Designer', 'Premium', 'Luxury', 'Casual', 'Formal', 'Party', 'Wedding',
    'Embroidered', 'Printed', 'Floral', 'Geometric', 'Plain', 'Embellished'
  ]
  
  // Colors for variations
  const colors = ['Pink', 'Blue', 'Red', 'Green', 'Yellow', 'Purple', 'Black', 'White', 'Navy', 'Maroon', 'Peach', 'Cream']
  
  // Sizes for variations
  const sizes = ['S', 'M', 'L', 'XL']
  
  // Check current product count
  let currentProductCount = await prisma.product.count()
  const targetProductCount = 200
  
  console.log(`Current products in database: ${currentProductCount}`)
  console.log(`Target product count: ${targetProductCount}`)
  
  /**
   * If we have more than 200 products, delete excess products
   * Keep the 200 most recently created products
   */
  if (currentProductCount > targetProductCount) {
    console.log(`Deleting ${currentProductCount - targetProductCount} excess products...`)
    
    // Get IDs of products to keep (200 most recent)
    const productsToKeep = await prisma.product.findMany({
      take: targetProductCount,
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    })
    
    const idsToKeep = productsToKeep.map(p => p.id)
    
    // Delete products not in the keep list
    const deleteResult = await prisma.product.deleteMany({
      where: {
        id: {
          notIn: idsToKeep,
        },
      },
    })
    
    console.log(`Deleted ${deleteResult.count} excess products`)
    
    // Recalculate product count after deletion
    // This ensures we know the actual count for creating new products
    currentProductCount = await prisma.product.count()
    console.log(`Product count after deletion: ${currentProductCount}`)
  }
  
  // Calculate how many products to create
  // After deletion (if any), this will be the difference needed to reach 200
  const productsToCreate = Math.max(0, targetProductCount - currentProductCount)
  
  if (productsToCreate > 0) {
    console.log(`Creating ${productsToCreate} new products...`)
    
    /**
     * Generate products programmatically
     * 
     * We create products with:
     * - Random combinations of style adjectives and product types
     * - Alternating between Summer and Winter categories
     * - Varied prices (1500-10000 PKR)
     * - Multiple size/color variations
     */
    for (let i = 0; i < productsToCreate; i++) {
      // Select random product type and style
      const productType = productTypes[Math.floor(Math.random() * productTypes.length)]
      const style = styleAdjectives[Math.floor(Math.random() * styleAdjectives.length)]
      
      // Alternate between Summer and Winter categories
      const category = i % 2 === 0 ? summerCategory : winterCategory
      const isSummer = category.id === summerCategory.id
      
      // Generate product title
      const title = `${style} ${productType}${isSummer ? ' - Summer' : ' - Winter'}`
      
      // Generate price (1500-10000 PKR)
      const basePrice = 1500 + Math.floor(Math.random() * 8500)
      const hasSale = Math.random() > 0.5 // 50% chance of having sale price
      const salePrice = hasSale ? basePrice * 0.7 : null // 30% discount if on sale
      
      // Generate description
      const description = `${title}. Premium quality fabric with elegant design. Perfect for ${isSummer ? 'warm weather' : 'cold weather'}.`
      
      // Generate variations (2-4 variations per product)
      const variationCount = 2 + Math.floor(Math.random() * 3) // 2-4 variations
      const variations = []
      
      for (let j = 0; j < variationCount; j++) {
        const size = sizes[Math.floor(Math.random() * sizes.length)]
        const color = colors[Math.floor(Math.random() * colors.length)]
        const stockQuantity = 5 + Math.floor(Math.random() * 20) // 5-24 stock
        
        // Check if this size/color combination already exists for this product
        const exists = variations.some(v => v.size === size && v.color === color)
        if (!exists) {
          variations.push({ size, color, stockQuantity })
        }
      }
      
      // Create product with variations
      const { variations: productVariations, ...productInfo } = {
        title,
        description,
        categoryId: category.id,
        price: basePrice,
        salePrice,
        variations,
      }
      
      const product = await prisma.product.create({
        data: {
          ...productInfo,
          variations: {
            create: productVariations,
          },
        },
      })
      
      // Log progress every 50 products
      if ((i + 1) % 50 === 0) {
        console.log(`Created ${i + 1}/${productsToCreate} products...`)
      }
    }
    
    console.log(`Successfully created ${productsToCreate} products`)
  } else {
    console.log('Product count is already at or above target. No new products created.')
  }
  
  // Verify final product count
  const finalProductCount = await prisma.product.count()
  console.log(`Final product count: ${finalProductCount}`)

  // Create Default Size Charts
  const sizeCharts = [
    // Kameez - Size S
    { product_type: 'kameez', brand: null, size_label: 'S', measurement_ranges: { chest_cm: { min: 80, max: 86 }, waist_cm: { min: 64, max: 70 }, hip_cm: { min: 84, max: 90 } }, is_default: true },
    // Kameez - Size M
    { product_type: 'kameez', brand: null, size_label: 'M', measurement_ranges: { chest_cm: { min: 86, max: 90 }, waist_cm: { min: 70, max: 76 }, hip_cm: { min: 90, max: 96 } }, is_default: true },
    // Kameez - Size L
    { product_type: 'kameez', brand: null, size_label: 'L', measurement_ranges: { chest_cm: { min: 90, max: 96 }, waist_cm: { min: 76, max: 82 }, hip_cm: { min: 96, max: 102 } }, is_default: true },
    // Kameez - Size XL
    { product_type: 'kameez', brand: null, size_label: 'XL', measurement_ranges: { chest_cm: { min: 96, max: 102 }, waist_cm: { min: 82, max: 88 }, hip_cm: { min: 102, max: 108 } }, is_default: true },
    // Kurta - Size S
    { product_type: 'kurta', brand: null, size_label: 'S', measurement_ranges: { chest_cm: { min: 80, max: 86 }, waist_cm: { min: 64, max: 70 }, hip_cm: { min: 84, max: 90 } }, is_default: true },
    // Kurta - Size M
    { product_type: 'kurta', brand: null, size_label: 'M', measurement_ranges: { chest_cm: { min: 86, max: 90 }, waist_cm: { min: 70, max: 76 }, hip_cm: { min: 90, max: 96 } }, is_default: true },
    // Kurta - Size L
    { product_type: 'kurta', brand: null, size_label: 'L', measurement_ranges: { chest_cm: { min: 90, max: 96 }, waist_cm: { min: 76, max: 82 }, hip_cm: { min: 96, max: 102 } }, is_default: true },
    // Kurta - Size XL
    { product_type: 'kurta', brand: null, size_label: 'XL', measurement_ranges: { chest_cm: { min: 96, max: 102 }, waist_cm: { min: 82, max: 88 }, hip_cm: { min: 102, max: 108 } }, is_default: true },
    // Dress - Size S
    { product_type: 'dress', brand: null, size_label: 'S', measurement_ranges: { chest_cm: { min: 80, max: 86 }, waist_cm: { min: 64, max: 70 }, hip_cm: { min: 84, max: 90 } }, is_default: true },
    // Dress - Size M
    { product_type: 'dress', brand: null, size_label: 'M', measurement_ranges: { chest_cm: { min: 86, max: 90 }, waist_cm: { min: 70, max: 76 }, hip_cm: { min: 90, max: 96 } }, is_default: true },
    // Dress - Size L
    { product_type: 'dress', brand: null, size_label: 'L', measurement_ranges: { chest_cm: { min: 90, max: 96 }, waist_cm: { min: 76, max: 82 }, hip_cm: { min: 96, max: 102 } }, is_default: true },
    // Dress - Size XL
    { product_type: 'dress', brand: null, size_label: 'XL', measurement_ranges: { chest_cm: { min: 96, max: 102 }, waist_cm: { min: 82, max: 88 }, hip_cm: { min: 102, max: 108 } }, is_default: true },
  ]

  // Create size charts using createMany with skipDuplicates
  // Note: upsert doesn't work well with null values in unique constraints
  await prisma.sizeChart.createMany({
    data: sizeCharts,
    skipDuplicates: true,
  })

  console.log('Size charts created:', sizeCharts.length)

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

