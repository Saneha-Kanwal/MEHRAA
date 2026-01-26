'use client'

import { formatCurrency } from '../../lib/utils'
import Link from 'next/link'

export default function OrderSummary({ cart, totals }) {
  return (
    <div className="card">
      <div className="card-body">
        <h3 className="card-title mb-4">Order Summary</h3>

        <div className="mb-3">
          <h5 className="mb-3">Items</h5>
          {cart.items.map((item) => {
            const product = item.productVariation?.product
            // Use sale price if available, otherwise use regular price
            const price = product?.salePrice || product?.price || 0
            const subtotal = price * item.quantity

            return (
              <div key={item.id} className="d-flex justify-content-between mb-2">
                <div>
                  <div className="fw-bold">{product?.title || 'Product'}</div>
                  <small className="text-muted">
                    {item.productVariation?.size} | {item.productVariation?.color} x {item.quantity}
                  </small>
                </div>
                <div className="text-end">
                  <div>{formatCurrency(subtotal)}</div>
                </div>
              </div>
            )
          })}
        </div>

        <hr />

        <div className="mb-2">
          <div className="d-flex justify-content-between mb-2">
            <span>Subtotal:</span>
            <span>{formatCurrency(totals.subtotal)}</span>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span>Shipping:</span>
            <span>{formatCurrency(totals.shippingCharges)}</span>
          </div>
        </div>

        <hr />

        <div className="d-flex justify-content-between mb-4">
          <strong>Total:</strong>
          <strong className="h5 mb-0">{formatCurrency(totals.total)}</strong>
        </div>

        <div className="alert alert-warning" role="alert">
          <small>
            <strong>Note:</strong> You will pay cash on delivery when you receive your order.
          </small>
        </div>

        <Link href="/cart" className="btn btn-outline-secondary w-100">
          Back to Cart
        </Link>
      </div>
    </div>
  )
}

