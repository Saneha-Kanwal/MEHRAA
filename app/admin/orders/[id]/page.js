import OrderDetailAdminClient from '../../../../components/admin/OrderDetailAdminClient'

export const metadata = {
  title: 'Order Details - Admin',
  description: 'View and manage order',
}

export default function AdminOrderDetailPage({ params }) {
  return (
    <div>
      <h2 className="mb-4">Order Details</h2>
      <OrderDetailAdminClient orderId={params.id} />
    </div>
  )
}

