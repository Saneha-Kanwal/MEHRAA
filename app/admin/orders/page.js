import OrdersListClient from '../../../components/admin/OrdersListClient'

export const metadata = {
  title: 'Manage Orders - Admin',
  description: 'Admin order management',
}

export default function AdminOrdersPage() {
  return (
    <div className="admin-orders-page">
      <div className="admin-orders-header">
        <div className="admin-orders-header-content">
          <div className="admin-orders-title-wrapper">
            <div className="admin-orders-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
            </div>
            <div>
              <h1 className="admin-orders-title">Orders</h1>
              <p className="admin-orders-subtitle">Manage and track all customer orders</p>
            </div>
          </div>
        </div>
      </div>
      <div className="admin-orders-content">
        <OrdersListClient />
      </div>
    </div>
  )
}

