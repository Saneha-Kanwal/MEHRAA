import CategoriesManagementClient from '../../../components/admin/CategoriesManagementClient'

export const metadata = {
  title: 'Manage Categories - Admin',
  description: 'Admin category management',
}

export default function AdminCategoriesPage() {
  return (
    <div className="admin-categories-page">
      <div className="admin-categories-header">
        <div className="admin-categories-header-content">
          <div className="admin-categories-title-wrapper">
            <div className="admin-categories-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </div>
            <div>
              <h1 className="admin-categories-title">Categories</h1>
              <p className="admin-categories-subtitle">Manage product categories and organize your inventory</p>
            </div>
          </div>
        </div>
      </div>
      <div className="admin-categories-content">
        <CategoriesManagementClient />
      </div>
    </div>
  )
}

