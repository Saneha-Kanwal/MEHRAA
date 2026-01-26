export const metadata = {
  title: 'Admin - Elegance Boutique',
  description: 'Admin dashboard',
}

export default function AdminLayout({ children }) {
  // Middleware handles authentication
  // Login page has its own layout at app/admin/login/layout.js that overrides this
  return (
    <div className="min-vh-100">
      <main>
        {children}
      </main>
    </div>
  )
}

