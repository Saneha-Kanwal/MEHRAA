import ShippingSettingsClient from '../../../components/admin/ShippingSettingsClient'

export const metadata = {
  title: 'Shipping Settings - Admin',
  description: 'Manage shipping charges',
}

export default function ShippingSettingsPage() {
  return (
    <div className="admin-settings-page">
      <div className="admin-settings-header">
        <div className="admin-settings-header-content">
          <div className="admin-settings-title-wrapper">
            <div className="admin-settings-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
            </div>
            <div>
              <h1 className="admin-settings-title">Shipping Settings</h1>
              <p className="admin-settings-subtitle">Configure shipping charges for your orders</p>
            </div>
          </div>
        </div>
      </div>
      <div className="admin-settings-content">
        <ShippingSettingsClient />
      </div>
    </div>
  )
}

