import OrderDetailClient from '../../../../../components/profile/OrderDetailClient'
import Link from 'next/link'

export const metadata = {
  title: 'Order Details - Elegance Boutique',
  description: 'View order details',
}

export default function OrderDetailPage({ params }) {
  return (
    <section className="order-detail-page-section">
      <div className="container">
        <div className="order-detail-page-header">
          <Link href="/profile/orders" className="order-detail-back-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            <span>Back to Orders</span>
          </Link>
          <div className="order-detail-title-wrapper">
            <div className="order-detail-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
            </div>
            <div>
              <h1 className="order-detail-page-title">Order Details</h1>
              <p className="order-detail-page-subtitle">View complete information about your order</p>
            </div>
          </div>
        </div>
        <OrderDetailClient orderId={params.id} />
      </div>
    </section>
  )
}

