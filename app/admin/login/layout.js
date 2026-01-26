// Separate layout for login page - no AdminNav, no admin layout
export default function AdminLoginLayout({ children }) {
  return (
    <div className="min-vh-100 bg-light">
      {children}
    </div>
  )
}

