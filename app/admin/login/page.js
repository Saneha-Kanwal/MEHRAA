import Image from 'next/image'
import Link from 'next/link'
import AdminLoginForm from '../../../components/admin/AdminLoginForm'

export const metadata = {
  title: 'Admin Login - MEHRAA',
  description: 'Admin login page',
}

export default function AdminLoginPage() {
  return (
    <div className="mehraa-auth-page mehraa-auth-page--admin" data-mehraa-auth>
      <div className="mehraa-auth-bg" aria-hidden>
        <Image
          src="/images/auth-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="mehraa-auth-bg__img"
        />
      </div>

      <main className="mehraa-auth-shell">
        <section className="mehraa-auth-card" aria-labelledby="mehraa-auth-title">
          <header className="mehraa-auth-card__header">
            <div className="mehraa-auth-logo" aria-hidden>
              <Image
                src="/images/mehraa-logo-user.png"
                alt=""
                width={88}
                height={88}
                priority
              />
            </div>
            <h1 className="mehraa-auth-wordmark">MEHRAA</h1>
            <p id="mehraa-auth-title" className="mehraa-auth-kicker">Admin Login</p>
          </header>

          <AdminLoginForm />

          <div className="mehraa-auth-card__footer">
            <p className="mehraa-auth-footer-line">
              <span className="mehraa-auth-footer-text">Are you a customer?</span>{' '}
              <Link href="/login" className="mehraa-auth-footer-link mehraa-auth-footer-link--inline">
                Login here
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
