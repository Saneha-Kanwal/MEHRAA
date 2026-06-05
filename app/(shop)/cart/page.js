import CartPageClient from '../../../components/cart/CartPageClient'

export const metadata = {
  title: 'Shopping Cart - Elegance Boutique',
  description: 'Review your shopping cart items',
}

export default function CartPage() {
  return (
    <section className="cart-page-section">
      <div className="container">
        <header className="cart-page-header">
          <h1 className="cart-page-title">Shopping Cart</h1>
          <p className="cart-page-subtitle">Review and manage your cart items</p>
        </header>
        <CartPageClient />
      </div>
    </section>
  )
}

