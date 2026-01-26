import CartPageClient from '../../../components/cart/CartPageClient'

export const metadata = {
  title: 'Shopping Cart - Elegance Boutique',
  description: 'Review your shopping cart items',
}

export default function CartPage() {
  return (
    <section className="section" style={{ paddingTop: 'clamp(1rem, 3vw, 2rem)', paddingBottom: 'clamp(2rem, 5vw, 3rem)' }}>
      <div className="container">
        <div className="mb-4">
          <h1 className="fw-bold mb-2" style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)', color: 'var(--text-primary)' }}>Shopping Cart</h1>
          <p className="text-muted mb-0" style={{ fontSize: 'clamp(0.875rem, 2.5vw, 1rem)' }}>Review and manage your cart items</p>
        </div>
        <CartPageClient />
      </div>
    </section>
  )
}

