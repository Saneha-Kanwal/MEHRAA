'use client'

import { useState, useEffect } from 'react'

export default function CheckoutForm({ user, onSubmit }) {
  const [formData, setFormData] = useState({
    deliveryName: '',
    deliveryPhone: '',
    deliveryAddress: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        deliveryName: user.name || '',
        deliveryPhone: user.phone || '',
        deliveryAddress: user.address || '',
      })
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      })
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.deliveryName || formData.deliveryName.trim().length === 0) {
      newErrors.deliveryName = 'Name is required'
    } else if (formData.deliveryName.length > 100) {
      newErrors.deliveryName = 'Name must be less than 100 characters'
    }

    if (!formData.deliveryPhone || formData.deliveryPhone.trim().length === 0) {
      newErrors.deliveryPhone = 'Phone is required'
    } else if (formData.deliveryPhone.length > 20) {
      newErrors.deliveryPhone = 'Phone must be less than 20 characters'
    }

    if (!formData.deliveryAddress || formData.deliveryAddress.trim().length === 0) {
      newErrors.deliveryAddress = 'Address is required'
    } else if (formData.deliveryAddress.length > 500) {
      newErrors.deliveryAddress = 'Address must be less than 500 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validate()) {
      return
    }

    setLoading(true)
    try {
      await onSubmit(formData)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="card-body">
        <h3 className="card-title mb-4">Delivery Information</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="deliveryName" className="form-label">
              Full Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${errors.deliveryName ? 'is-invalid' : ''}`}
              id="deliveryName"
              name="deliveryName"
              value={formData.deliveryName}
              onChange={handleChange}
              required
              maxLength={100}
              disabled={loading}
            />
            {errors.deliveryName && (
              <div className="invalid-feedback">{errors.deliveryName}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="deliveryPhone" className="form-label">
              Phone Number <span className="text-danger">*</span>
            </label>
            <input
              type="tel"
              className={`form-control ${errors.deliveryPhone ? 'is-invalid' : ''}`}
              id="deliveryPhone"
              name="deliveryPhone"
              value={formData.deliveryPhone}
              onChange={handleChange}
              required
              maxLength={20}
              disabled={loading}
            />
            {errors.deliveryPhone && (
              <div className="invalid-feedback">{errors.deliveryPhone}</div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="deliveryAddress" className="form-label">
              Delivery Address <span className="text-danger">*</span>
            </label>
            <textarea
              className={`form-control ${errors.deliveryAddress ? 'is-invalid' : ''}`}
              id="deliveryAddress"
              name="deliveryAddress"
              rows="4"
              value={formData.deliveryAddress}
              onChange={handleChange}
              required
              maxLength={500}
              disabled={loading}
            />
            {errors.deliveryAddress && (
              <div className="invalid-feedback">{errors.deliveryAddress}</div>
            )}
          </div>

          <div className="alert alert-info" role="alert">
            <strong>Payment Method:</strong> Cash on Delivery (COD) only
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-100"
            disabled={loading}
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  )
}

