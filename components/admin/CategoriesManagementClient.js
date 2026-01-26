'use client'

import { useState, useEffect } from 'react'
import CategoryForm from './CategoryForm'

export default function CategoriesManagementClient() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingCategory, setEditingCategory] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/categories')
      const data = await response.json()

      if (response.ok && data.success) {
        setCategories(data.categories || [])
      } else {
        setError(data.error?.message || 'Failed to load categories')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (formData) => {
    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchCategories()
        setShowForm(false)
        alert('Category created successfully')
      } else {
        alert(data.error?.message || 'Failed to create category')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    }
  }

  const handleUpdate = async (categoryId, formData) => {
    try {
      const response = await fetch(`/api/admin/categories/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchCategories()
        setEditingCategory(null)
        alert('Category updated successfully')
      } else {
        alert(data.error?.message || 'Failed to update category')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    }
  }

  const handleDelete = async (categoryId, categoryName) => {
    if (
      !confirm(
        `Are you sure you want to delete "${categoryName}"? This action cannot be undone.`
      )
    ) {
      return
    }

    try {
      const response = await fetch(`/api/admin/categories/${categoryId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        fetchCategories()
        alert('Category deleted successfully')
      } else {
        alert(data.error?.message || 'Failed to delete category')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="admin-categories-loading">
        <div className="admin-loading-spinner">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        </div>
        <p className="admin-loading-text">Loading categories...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-categories-error">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p className="admin-error-text">{error}</p>
      </div>
    )
  }

  return (
    <div>
      {!showForm && !editingCategory && (
        <div className="admin-categories-actions">
          <button
            className="admin-add-category-btn"
            onClick={() => setShowForm(true)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Add New Category</span>
          </button>
        </div>
      )}

      {(showForm || editingCategory) && (
        <div className="admin-category-form-wrapper">
          <div className="admin-category-form-header">
            <h3 className="admin-category-form-title">
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </h3>
          </div>
          <div className="admin-category-form-body">
            <CategoryForm
              category={editingCategory}
              onSubmit={editingCategory 
                ? (formData) => handleUpdate(editingCategory.id, formData)
                : handleCreate
              }
              onCancel={() => {
                setShowForm(false)
                setEditingCategory(null)
              }}
            />
          </div>
        </div>
      )}

      {categories.length === 0 ? (
        <div className="admin-categories-empty">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          <p className="admin-empty-text">No categories found.</p>
          {!showForm && !editingCategory && (
            <button
              className="admin-empty-btn"
              onClick={() => setShowForm(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Create Your First Category</span>
            </button>
          )}
        </div>
      ) : (
        <div className="admin-categories-table-wrapper">
          <div className="admin-categories-table-container">
            <table className="admin-categories-table">
              <thead>
                <tr>
                  <th className="admin-categories-th">Name</th>
                  <th className="admin-categories-th">Description</th>
                  <th className="admin-categories-th">Products</th>
                  <th className="admin-categories-th admin-categories-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="admin-categories-row">
                    <td className="admin-categories-td">
                      <span className="admin-category-name">{category.name}</span>
                    </td>
                    <td className="admin-categories-td">
                      <span className="admin-category-description">{category.description || '—'}</span>
                    </td>
                    <td className="admin-categories-td">
                      <span className="admin-category-count">{category.productCount || 0}</span>
                    </td>
                    <td className="admin-categories-td admin-categories-td-actions">
                      <div className="admin-category-actions-group">
                        <button
                          className="admin-category-edit-btn"
                          onClick={() => setEditingCategory(category)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                          <span>Edit</span>
                        </button>
                        <button
                          className="admin-category-delete-btn"
                          onClick={() => handleDelete(category.id, category.name)}
                          disabled={category.productCount > 0}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

