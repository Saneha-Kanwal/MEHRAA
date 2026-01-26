'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProfileForm from './ProfileForm'

export default function ProfilePageClient() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/me')
      const data = await response.json()

      if (response.ok && data.success) {
        setUser(data.user)
      } else {
        if (response.status === 401) {
          router.push('/login?redirect=/profile')
        } else {
          setError(data.error?.message || 'Failed to load profile')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (formData) => {
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setUser(data.user)
        alert('Profile updated successfully!')
      } else {
        alert(data.error?.message || 'Failed to update profile')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="row">
      <div className="col-md-8">
        <div className="card">
          <div className="card-body">
            <h3 className="card-title mb-4">Profile Information</h3>
            <ProfileForm user={user} onSubmit={handleUpdate} />
          </div>
        </div>
      </div>
    </div>
  )
}

