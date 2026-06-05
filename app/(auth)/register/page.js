import Image from 'next/image'
import Link from 'next/link'
import RegisterForm from '../../../components/auth/RegisterForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Create Account - MEHRAA',
  description: 'Create your MEHRAA account',
}

export default function RegisterPage() {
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
            <p id="mehraa-auth-title" className="mehraa-auth-kicker">Create Account</p>
          </header>

          <RegisterForm />

          <div className="mehraa-auth-card__footer">
            <p className="mehraa-auth-footer-line">
              <span className="mehraa-auth-footer-text">Already have an account?</span>{' '}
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
