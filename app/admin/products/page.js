import Link from 'next/link'
import ProductsListClient from '../../../components/admin/ProductsListClient'

export const metadata = {
  title: 'Manage Products - Admin',
  description: 'Admin product management',
}

export default function AdminProductsPage() {
  return (
    <div className="admin-products-page">
      <div className="admin-products-header">
        <div className="admin-products-header-content">
          <div className="admin-products-title-wrapper">
            <svg className="admin-products-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            <div>
              <h1 className="admin-products-title">Manage Products</h1>
              <p className="admin-products-subtitle">View, edit, and manage all your products</p>
            </div>
          </div>
          <Link href="/admin/products/new" className="admin-add-product-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Add New Product</span>
          </Link>
        </div>
      </div>
      <ProductsListClient />
    </div>
  )
}
