# Virtual Try-On Feature - Code Reference & Examples

## 📚 Component Usage Examples

### 1. Using TryOnButton Standalone

```jsx
import TryOnButton from '@/components/try-on/TryOnButton'

export default function MyComponent() {
  const product = {
    id: '123',
    title: 'Beautiful Red Dress',
    price: 5000,
    images: ['image-url.jpg']
  }

  return (
    <div>
      <TryOnButton product={product} />
    </div>
  )
}
```

### 2. Using TryOnModal Directly

```jsx
import { useState } from 'react'
import TryOnModal from '@/components/try-on/TryOnModal'

export default function CustomProductView() {
  const [showTryOn, setShowTryOn] = useState(false)

  const product = {
    id: '123',
    title: 'Elegant Shalwar Kameez',
    price: 3500,
    images: ['url-to-image.jpg']
  }

  return (
    <>
      <button onClick={() => setShowTryOn(true)}>
        Open Virtual Try-On
      </button>

      <TryOnModal
        isOpen={showTryOn}
        onClose={() => setShowTryOn(false)}
        product={product}
      />
    </>
  )
}
```

### 3. Accessing Try-On Gallery (Admin)

```jsx
// app/admin/try-on-gallery/page.js
'use client'

import { useEffect, useState } from 'react'

export default function TryOnGallery() {
  const [gallery, setGallery] = useState([])

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await fetch('/api/try-on/gallery')
        const data = await response.json()
        setGallery(data.items)
      } catch (error) {
        console.error('Failed to fetch gallery:', error)
      }
    }

    fetchGallery()
  }, [])

  return (
    <div>
      <h1>Try-On Gallery</h1>
      {gallery.map((item) => (
        <div key={item.id}>
          <img src={item.resultImageUrl} alt={item.productTitle} />
          <p>{item.productTitle}</p>
          <p>{new Date(item.createdAt).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  )
}
```

---

## 🔌 API Integration Examples

### Fashn.it API Integration

**Already configured in**: `app/api/try-on/process/route.js`

```javascript
// Example implementation (already in route.js)
async function callFashnAPI(selfieBase64, productImageUrl) {
  const response = await fetch('https://api.fashn.it/v1/try-on', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.FASHN_IT_API_KEY,
    },
    body: JSON.stringify({
      selfieImage: selfieBase64,
      productImage: productImageUrl,
      category: 'dress',
    }),
  })

  const data = await response.json()
  return data.result // Returns base64 or URL
}
```

**Test with cURL**:
```bash
curl -X POST https://api.fashn.it/v1/try-on \
  -H "X-API-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "selfieImage": "base64_image_data",
    "productImage": "https://example.com/product.jpg",
    "category": "dress"
  }'
```

### Kolors API Integration (Future)

```javascript
// Example for Kolors API (to implement in future)
async function callKolorsAPI(selfieBase64, productImageUrl) {
  const response = await fetch('https://api.kolors.example.com/tryon', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.KOLORS_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_image: selfieBase64,
      garment_image: productImageUrl,
      garment_type: 'dress',
    }),
  })

  const data = await response.json()
  return {
    resultImage: data.output_image,
    confidence: data.confidence,
  }
}
```

### Custom API Template

```javascript
// Template for custom API provider
async function callCustomAPI(selfieBase64, productImageUrl, productTitle) {
  const response = await fetch(process.env.CUSTOM_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.CUSTOM_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      // Format based on your API documentation
      user_photo: selfieBase64,
      product_image: productImageUrl,
      product_name: productTitle,
      // Add other required fields
    }),
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`)
  }

  const data = await response.json()
  return {
    resultImage: data.result_image || data.output,
    confidence: data.confidence_score,
  }
}
```

---

## 🛒 E-commerce Integration Examples

### Add to Cart with Try-On Metadata

```jsx
// Enhance add-to-cart to include try-on reference
const handleAddToCart = async (product, tryOnImageUrl) => {
  try {
    const response = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: product.id,
        quantity: 1,
        metadata: {
          tryOnImageUrl, // Store reference to try-on image
          tryOnDate: new Date().toISOString(),
        },
      }),
    })

    if (response.ok) {
      alert('✅ Product added with try-on reference!')
    }
  } catch (error) {
    console.error('Add to cart error:', error)
  }
}
```

### Create Order with Try-On Reference

```jsx
// During checkout, include try-on information
const createOrder = async (cartItems, tryOnData) => {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: cartItems,
      tryOnHistory: tryOnData, // Include try-on references
      shippingAddress: {...},
      paymentMethod: 'card',
    }),
  })

  return await response.json()
}
```

---

## 📊 Analytics Integration

### Track Try-On Events

```javascript
// Track when users complete try-on
const trackTryOnEvent = (productId, success, duration) => {
  // Google Analytics
  if (window.gtag) {
    window.gtag('event', 'try_on_completed', {
      product_id: productId,
      success: success,
      duration_ms: duration,
    })
  }

  // Custom analytics
  fetch('/api/analytics/try-on', {
    method: 'POST',
    body: JSON.stringify({
      event: 'try_on_completed',
      productId,
      success,
      duration,
      timestamp: new Date(),
    }),
  })
}
```

### Dashboard Stats

```jsx
// Display try-on statistics
export default function TryOnStats() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const fetchStats = async () => {
      const response = await fetch('/api/try-on/stats')
      const data = await response.json()
      setStats(data)
    }

    fetchStats()
  }, [])

  if (!stats) return <div>Loading...</div>

  return (
    <div>
      <h2>Virtual Try-On Statistics</h2>
      <p>Total Tries: {stats.totalTries}</p>
      <p>Success Rate: {stats.successRate}%</p>
      <p>Avg Duration: {stats.avgDuration}s</p>
      <p>Conversion Rate: {stats.conversionRate}%</p>
    </div>
  )
}
```

---

## 🧪 Testing Examples

### Unit Test - WebcamCapture Component

```javascript
// __tests__/WebcamCapture.test.js
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WebcamCapture from '@/components/try-on/WebcamCapture'

describe('WebcamCapture', () => {
  it('renders capture button', () => {
    const mockOnCapture = jest.fn()
    const mockOnBack = jest.fn()

    render(
      <WebcamCapture 
        onCapture={mockOnCapture}
        onBack={mockOnBack}
      />
    )

    expect(screen.getByText('📸 Capture Photo')).toBeInTheDocument()
  })

  it('calls onBack when back button clicked', async () => {
    const mockOnCapture = jest.fn()
    const mockOnBack = jest.fn()

    render(
      <WebcamCapture 
        onCapture={mockOnCapture}
        onBack={mockOnBack}
      />
    )

    const backButton = screen.getByText('← Back')
    await userEvent.click(backButton)

    expect(mockOnBack).toHaveBeenCalled()
  })
})
```

### Integration Test - Try-On Flow

```javascript
// __tests__/try-on-flow.integration.test.js
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TryOnButton from '@/components/try-on/TryOnButton'

describe('Virtual Try-On Flow', () => {
  const mockProduct = {
    id: '123',
    title: 'Test Dress',
    price: 5000,
    images: ['test-image.jpg'],
  }

  it('completes full try-on flow', async () => {
    render(<TryOnButton product={mockProduct} />)

    // Click camera button
    const cameraButton = screen.getByRole('button', { name: /try on/i })
    await userEvent.click(cameraButton)

    // Modal should open
    await waitFor(() => {
      expect(screen.getByText(/capture your photo/i)).toBeInTheDocument()
    })
  })
})
```

### API Endpoint Test

```javascript
// __tests__/api/try-on-process.test.js
import { POST } from '@/app/api/try-on/process/route'

describe('POST /api/try-on/process', () => {
  it('returns error without required fields', async () => {
    const request = new Request('http://localhost/api/try-on/process', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(data.success).toBe(false)
    expect(response.status).toBe(400)
  })

  it('processes valid try-on request', async () => {
    const request = new Request('http://localhost/api/try-on/process', {
      method: 'POST',
      body: JSON.stringify({
        selfieImage: 'base64data',
        productImageUrl: 'https://example.com/product.jpg',
        productId: '123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(data.success).toBe(true) // Or isMock: true in dev mode
  })
})
```

---

## 🔧 Configuration Examples

### Environment Variables Template

```env
# .env.local

# Virtual Try-On API
FASHN_IT_API_KEY=sk_live_your_api_key_here

# Optional: Custom API endpoint
CUSTOM_TRYON_API_ENDPOINT=https://api.example.com/try-on
CUSTOM_TRYON_API_KEY=your_key_here

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/db

# Next.js
NEXTAUTH_SECRET=your_secret_here
```

### Next.js Config Update

```javascript
// next.config.js

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.fashn.it',
      },
      {
        protocol: 'https',
        hostname: '*.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  // Allow form data in API routes
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
}

module.exports = nextConfig
```

---

## 📱 Mobile-Specific Considerations

### Responsive Design Example

```jsx
// Mobile-optimized try-on component
export default function MobileTryOn() {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

  return (
    <div
      style={{
        aspectRatio: isMobile ? '9/16' : '4/3',
        maxWidth: isMobile ? '100%' : '600px',
      }}
    >
      {/* Component content */}
    </div>
  )
}
```

### Camera Permissions for Mobile

```javascript
// Request appropriate permissions
async function requestMobilePermissions() {
  try {
    // iOS 14.5+ requires explicit permission request
    const permission = await navigator.permissions.query({
      name: 'camera',
    })

    if (permission.state === 'denied') {
      alert('Camera permission required for try-on feature')
    }
  } catch (err) {
    console.error('Permission check failed:', err)
  }
}
```

---

## 🐛 Debugging Tips

### Enable Verbose Logging

```javascript
// Add to your component for debugging
if (process.env.NODE_ENV === 'development') {
  console.log('Try-on modal opened')
  console.log('Product:', product)
  console.log('Selfie captured:', !!selfieImage)
  console.log('Processing...', stage === STAGES.PROCESSING)
}
```

### API Response Debugging

```javascript
// In try-on process route
console.log('Request received:', {
  selfieLength: selfieImage?.length,
  productUrl: productImageUrl,
  timestamp: new Date().toISOString(),
})

console.log('API Response:', {
  status: response.status,
  resultImage: resultImage?.substring(0, 50) + '...',
})
```

### Network Tab Analysis

```
1. Open DevTools → Network tab
2. Click camera button
3. Look for requests to:
   - /api/try-on/process (POST)
   - https://api.fashn.it/v1/try-on (external)
4. Check response status and data
5. Review timing for performance
```

---

## 📚 Additional Resources

- **Next.js Image Component**: https://nextjs.org/docs/basic-features/image-optimization
- **Web APIs - getUserMedia**: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- **Canvas API**: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
- **Fashn.it Documentation**: https://fashn.it/api-documentation
- **FormData MDN**: https://developer.mozilla.org/en-US/docs/Web/API/FormData

---

**Last Updated**: May 4, 2026
**Version**: 1.0.0
