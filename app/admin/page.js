import AdminDashboardClient from '../../components/admin/AdminDashboardClient'

export const metadata = {
  title: 'Admin Dashboard - Elegance Boutique',
  description: 'Admin dashboard',
}

export default function AdminDashboardPage() {
  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-header">
        <div className="admin-dashboard-header-content">
          <div className="admin-dashboard-title-wrapper">
            <svg className="admin-dashboard-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            <div>
              <h1 className="admin-dashboard-title">Admin Dashboard</h1>
              <p className="admin-dashboard-subtitle">Welcome back! Here's what's happening with your store.</p>
            </div>
          </div>
        </div>
      </div>
      <AdminDashboardClient />
    </div>
  )
}
