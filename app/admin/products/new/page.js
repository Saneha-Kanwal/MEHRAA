import ProductFormClient from '../../../../components/admin/ProductFormClient'

export const metadata = {
  title: 'Add New Product - Admin',
  description: 'Add a new product',
}

export default function NewProductPage() {
  return (
    <div>
      <h2 className="mb-4">Add New Product</h2>
      <ProductFormClient />
    </div>
  )
}

