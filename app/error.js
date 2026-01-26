'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-6 text-center">
          <h1 className="display-1">⚠️</h1>
          <h2 className="mb-4">Something went wrong!</h2>
          <p className="text-muted mb-4">
            We encountered an unexpected error. Please try again or contact support if the problem persists.
          </p>
          <div className="d-flex gap-2 justify-content-center">
            <button
              className="btn btn-primary"
              onClick={reset}
            >
              Try Again
            </button>
            <Link href="/" className="btn btn-outline-secondary">
              Go to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

