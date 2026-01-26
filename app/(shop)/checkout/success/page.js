import OrderSuccessClient from '../../../../components/checkout/OrderSuccessClient'

export const metadata = {
  title: 'Order Confirmed - Elegance Boutique',
  description: 'Your order has been placed successfully',
}

export default function OrderSuccessPage({ searchParams }) {
  const orderId = searchParams.orderId

  return (
    <div className="container my-5">
      <OrderSuccessClient orderId={orderId} />
    </div>
  )
}

