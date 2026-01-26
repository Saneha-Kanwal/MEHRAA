import ShippingSettingsClient from '../../../components/admin/ShippingSettingsClient'

export const metadata = {
  title: 'Shipping Settings - Admin',
  description: 'Manage shipping charges',
}

export default function ShippingSettingsPage() {
  return (
    <div>
      <h2 className="mb-4">Shipping Settings</h2>
      <ShippingSettingsClient />
    </div>
  )
}

