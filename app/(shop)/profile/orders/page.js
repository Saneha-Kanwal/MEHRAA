import OrderHistoryClient from '../../../../components/profile/OrderHistoryClient'

export const metadata = {
  title: 'My Orders - Elegance Boutique',
  description: 'View your order history',
}

export default function OrderHistoryPage() {
  return (
    <section className="orders-page-section">
      <div className="container">
        <div className="orders-page-header">
          <div className="orders-page-title-wrapper">
            <div className="orders-page-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
            </div>
            <div>
              <h1 className="orders-page-title">My Orders</h1>
              <p className="orders-page-subtitle">Track and manage all your orders</p>
            </div>
          </div>
        </div>
        <OrderHistoryClient />
      </div>
    </section>
  )
}

