import ProductFormClient from '../../../../components/admin/ProductFormClient'

export const metadata = {
  title: 'Edit Product - Admin',
  description: 'Edit product',
}

export default function EditProductPage({ params }) {
  return (
    <div>
      <h2 className="mb-4">Edit Product</h2>
      <ProductFormClient productId={params.id} />
    </div>
  )
}

