import CheckoutPageClient from '../../../components/checkout/CheckoutPageClient'

export const metadata = {
  title: 'Checkout - Elegance Boutique',
  description: 'Complete your order',
}

export default function CheckoutPage() {
  return (
    <div className="container my-4">
      <h1 className="h2 mb-4">Checkout</h1>
      <CheckoutPageClient />
    </div>
  )
}

