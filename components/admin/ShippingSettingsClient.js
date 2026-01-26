'use client'

import { useState, useEffect } from 'react'

export default function ShippingSettingsClient() {
  const [shippingCharge, setShippingCharge] = useState(null)
  const [formData, setFormData] = useState({
    amount: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings')
      const data = await response.json()

      if (response.ok && data.success) {
        const charge = data.settings?.shippingCharge
        setShippingCharge(charge)
        setFormData({
          amount: charge?.amount ? parseFloat(charge.amount).toFixed(2) : '0.00',
        })
      } else {
        setError(data.error?.message || 'Failed to load settings')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/admin/settings/shipping', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(formData.amount) || 0,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setSuccess('Shipping charges updated successfully')
        fetchSettings()
      } else {
        setError(data.error?.message || 'Failed to update shipping charges')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-settings-loading">
        <div className="admin-loading-spinner">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        </div>
        <p className="admin-loading-text">Loading settings...</p>
      </div>
    )
  }

  return (
    <div className="admin-settings-wrapper">
      <div className="admin-settings-card">
        <div className="admin-settings-card-header">
          <div className="admin-settings-card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <h3 className="admin-settings-card-title">Shipping Charges</h3>
        </div>

        <div className="admin-settings-card-body">
          {error && (
            <div className="admin-settings-error" role="alert">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="admin-settings-success" role="alert">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-settings-form">
            <div className="admin-settings-form-group">
              <label htmlFor="amount" className="admin-settings-label">
                Shipping Charge (PKR) <span className="admin-settings-required">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="admin-settings-input"
                id="amount"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                disabled={saving}
                placeholder="0.00"
              />
              <small className="admin-settings-help-text">
                This charge will be applied to all new orders. Previous active charge will be deactivated.
              </small>
            </div>

            {shippingCharge && (
              <div className="admin-settings-current-info">
                <div className="admin-settings-current-label">Current Active Charge</div>
                <div className="admin-settings-current-value">
                  PKR {parseFloat(shippingCharge.amount).toFixed(2)}
                </div>
                <div className="admin-settings-current-date">
                  Set on {new Date(shippingCharge.createdAt).toLocaleDateString('en-PK', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="admin-settings-submit-btn"
              disabled={saving}
            >
              {saving ? (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="admin-settings-spinner">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                    <polyline points="7 3 7 8 15 8"></polyline>
                  </svg>
                  <span>Update Shipping Charges</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

