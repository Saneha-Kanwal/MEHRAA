import Image from 'next/image'
import Link from 'next/link'
import LoginForm from '../../../components/auth/LoginForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Login - MEHRAA',
  description: 'Login to your MEHRAA account',
}

export default function LoginPage() {
  return (
    <div className="mehraa-auth-page" data-mehraa-auth>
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
            <p id="mehraa-auth-title" className="mehraa-auth-kicker">Welcome Back</p>
          </header>

          <LoginForm />

          <div className="mehraa-auth-card__footer">
            <p className="mehraa-auth-footer-line">
              <span className="mehraa-auth-footer-text">Are you admin?</span>{' '}
              <Link href="/admin/login" className="mehraa-auth-footer-link mehraa-auth-footer-link--inline">
                Login here
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
