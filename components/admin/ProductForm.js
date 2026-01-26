'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

const SIZES = ['S', 'M', 'L', 'XL']

export default function ProductForm({ product, categories, onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    price: '',
    salePrice: '',
  })
  const [variations, setVariations] = useState([
    { size: 'S', color: '', stockQuantity: 0 },
  ])
  const [images, setImages] = useState([])
  const [imageFiles, setImageFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        categoryId: product.categoryId || '',
        price: product.price || '',
        salePrice: product.salePrice || '',
      })
      setVariations(
        product.variations?.length > 0
          ? product.variations.map((v) => ({
              id: v.id,
              size: v.size,
              color: v.color,
              stockQuantity: v.stockQuantity,
            }))
          : [{ size: 'S', color: '', stockQuantity: 0 }]
      )
      setImages(product.images || [])
    }
  }, [product])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      })
    }
  }

  const handleVariationChange = (index, field, value) => {
    const newVariations = [...variations]
    newVariations[index] = {
      ...newVariations[index],
      [field]: field === 'stockQuantity' ? parseInt(value) || 0 : value,
    }
    setVariations(newVariations)
  }

  const addVariation = () => {
    setVariations([
      ...variations,
      { size: 'S', color: '', stockQuantity: 0 },
    ])
  }

  const removeVariation = (index) => {
    if (variations.length > 1) {
      setVariations(variations.filter((_, i) => i !== index))
    }
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 3 - images.length)
    setImageFiles([...imageFiles, ...files])

    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImages([
          ...images,
          { url: e.target.result, file, isNew: true },
        ])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index)
    const newImageFiles = imageFiles.filter((_, i) => i < newImages.filter((img) => img.isNew).length)
    setImages(newImages)
    setImageFiles(newImageFiles)
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.title || formData.title.trim().length === 0) {
      newErrors.title = 'Title is required'
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must be less than 200 characters'
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Category is required'
    }

    if (!formData.price || parseFloat(formData.price) < 0) {
      newErrors.price = 'Price is required and must be positive'
    }

    if (formData.salePrice && parseFloat(formData.salePrice) >= parseFloat(formData.price)) {
      newErrors.salePrice = 'Sale price must be less than regular price'
    }

    if (variations.length === 0) {
      newErrors.variations = 'At least one variation is required'
    }

    variations.forEach((v, index) => {
      if (!v.color || v.color.trim().length === 0) {
        newErrors[`variation_${index}_color`] = 'Color is required'
      }
      if (v.stockQuantity < 0) {
        newErrors[`variation_${index}_stock`] = 'Stock quantity must be non-negative'
      }
    })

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
      const formDataToSend = new FormData()
      formDataToSend.append('title', formData.title)
      formDataToSend.append('description', formData.description || '')
      formDataToSend.append('categoryId', formData.categoryId)
      formDataToSend.append('price', formData.price)
      if (formData.salePrice) {
        formDataToSend.append('salePrice', formData.salePrice)
      }
      formDataToSend.append('variations', JSON.stringify(variations))

      // Add new image files
      imageFiles.forEach((file, index) => {
        formDataToSend.append(`images`, file)
      })

      // Add existing image IDs (for edit mode)
      images
        .filter((img) => !img.isNew && img.id)
        .forEach((img) => {
          formDataToSend.append('existingImageIds', img.id)
        })

      await onSubmit(formDataToSend)
    } catch (err) {
      alert('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">
              Title <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength={200}
              disabled={loading}
            />
            {errors.title && (
              <div className="invalid-feedback">{errors.title}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              className="form-control"
              id="description"
              name="description"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="categoryId" className="form-label">
              Category <span className="text-danger">*</span>
            </label>
            <select
              className={`form-select ${errors.categoryId ? 'is-invalid' : ''}`}
              id="categoryId"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <div className="invalid-feedback">{errors.categoryId}</div>
            )}
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label htmlFor="price" className="form-label">
                Price (PKR) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                disabled={loading}
              />
              {errors.price && (
                <div className="invalid-feedback">{errors.price}</div>
              )}
            </div>
            <div className="col-md-6">
              <label htmlFor="salePrice" className="form-label">
                Sale Price (PKR)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={`form-control ${errors.salePrice ? 'is-invalid' : ''}`}
                id="salePrice"
                name="salePrice"
                value={formData.salePrice}
                onChange={handleChange}
                disabled={loading}
              />
              {errors.salePrice && (
                <div className="invalid-feedback">{errors.salePrice}</div>
              )}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Product Images (Max 3)</label>
            <div className="row mb-2">
              {images.map((img, index) => (
                <div key={index} className="col-md-4 mb-2">
                  <div className="position-relative">
                    <Image
                      src={img.url}
                      alt={`Product image ${index + 1}`}
                      width={200}
                      height={200}
                      className="img-thumbnail"
                      style={{ objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
                      onClick={() => removeImage(index)}
                      disabled={loading}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {images.length < 3 && (
              <input
                type="file"
                className="form-control"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={loading}
              />
            )}
            <small className="form-text text-muted">
              Accepted formats: JPG, PNG, WebP. Max 5MB per image.
            </small>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label className="form-label mb-0">
                Variations <span className="text-danger">*</span>
              </label>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={addVariation}
                disabled={loading}
              >
                Add Variation
              </button>
            </div>
            {errors.variations && (
              <div className="text-danger small mb-2">{errors.variations}</div>
            )}
            {variations.map((variation, index) => (
              <div key={index} className="card mb-2">
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-3">
                      <label className="form-label">Size</label>
                      <select
                        className="form-select"
                        value={variation.size}
                        onChange={(e) =>
                          handleVariationChange(index, 'size', e.target.value)
                        }
                        disabled={loading}
                      >
                        {SIZES.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Color</label>
                      <input
                        type="text"
                        className={`form-control ${
                          errors[`variation_${index}_color`] ? 'is-invalid' : ''
                        }`}
                        value={variation.color}
                        onChange={(e) =>
                          handleVariationChange(index, 'color', e.target.value)
                        }
                        maxLength={50}
                        disabled={loading}
                      />
                      {errors[`variation_${index}_color`] && (
                        <div className="invalid-feedback">
                          {errors[`variation_${index}_color`]}
                        </div>
                      )}
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Stock</label>
                      <input
                        type="number"
                        min="0"
                        className={`form-control ${
                          errors[`variation_${index}_stock`] ? 'is-invalid' : ''
                        }`}
                        value={variation.stockQuantity}
                        onChange={(e) =>
                          handleVariationChange(
                            index,
                            'stockQuantity',
                            e.target.value
                          )
                        }
                        disabled={loading}
                      />
                      {errors[`variation_${index}_stock`] && (
                        <div className="invalid-feedback">
                          {errors[`variation_${index}_stock`]}
                        </div>
                      )}
                    </div>
                    <div className="col-md-2 d-flex align-items-end">
                      {variations.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger w-100"
                          onClick={() => removeVariation(index)}
                          disabled={loading}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
            </button>
            <a href="/admin/products" className="btn btn-outline-secondary">
              Cancel
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}

