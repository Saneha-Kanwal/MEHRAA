import Link from 'next/link'

import { ShopReveal } from '../ShopReveal'
import '../shop-reveal.css'
import './terms.css'

export const metadata = {
  title: 'Terms & Conditions - MEHRAA',
  description: 'Terms and conditions for shopping at MEHRAA.',
}

const SECTIONS = [
  {
    title: '1. Acceptance of terms',
    body: [
      'By accessing and using MEHRAA’s website and services, you accept and agree to be bound by the terms and conditions set out here. If you do not agree, please do not use our services.',
    ],
  },
  {
    title: '2. Account registration',
    body: [
      'To place an order, you may need to create an account with accurate, complete information. You are responsible for keeping your login details confidential and for all activity under your account.',
    ],
  },
  {
    title: '3. Products and pricing',
    body: [
      'All products are subject to availability. We may discontinue any product at any time. Prices are shown in Pakistani Rupees (PKR) and may change without notice. Sale prices apply for the period shown or until stock runs out.',
    ],
  },
  {
    title: '4. Orders and payment',
    body: [
      'Orders are subject to availability and acceptance by MEHRAA. Where Cash on Delivery (COD) is offered, payment is due when your order is delivered, for the total shown at checkout including applicable charges.',
    ],
  },
  {
    title: '5. Shipping and delivery',
    body: [
      'We deliver to addresses within Pakistan unless otherwise stated on the site. Shipping charges and estimates are shown at checkout. Delivery times are estimates and may vary by location or circumstances outside our control. You are responsible for accurate delivery details.',
    ],
  },
  {
    title: '6. Order confirmation',
    body: [
      'After you place an order, you should receive confirmation through the website or associated communication flows. Please review your order details and contact us promptly if something looks incorrect.',
    ],
  },
  {
    title: '7. Product information',
    body: [
      'We aim for accurate descriptions, images, and product information. We do not warrant that all content is error-free or that colours will exactly match every display. Images are illustrative.',
    ],
  },
  {
    title: '8. Stock availability',
    body: [
      'If an item is unavailable after you order, we will notify you and may offer substitution where appropriate, or cancellation of that line item, in line with our policies.',
    ],
  },
  {
    title: '9. User responsibilities',
    body: [
      'You agree to use MEHRAA only for lawful purposes and in line with these terms. Keep your account information up to date.',
    ],
  },
  {
    title: '10. Limitation of liability',
    body: [
      'To the extent permitted by law, MEHRAA shall not be liable for indirect, incidental, special, or consequential damages arising from your use of the site or products.',
    ],
  },
  {
    title: '11. Changes to terms',
    body: [
      'We may update these Terms & Conditions at any time. Changes take effect when posted on this page. Continued use of the site after changes constitutes acceptance of the updated terms.',
    ],
  },
  {
    title: '12. Contact',
    body: [
      'If you have questions about these Terms & Conditions, please reach out through the contact options provided on the website or our customer support channels.',
    ],
  },
]

export default function TermsPage() {
  const updated = new Date().toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <section className="terms-page">
      <div className="container">
        <header className="terms-page__header">
          <p className="terms-page__kicker">Legal</p>
          <h1 className="terms-page__title">Terms &amp; Conditions</h1>
          <p className="terms-page__lead">
            Clear, readable terms for shopping on MEHRAA — Pakistani fashion with the same care we bring to product
            pages and checkout.
          </p>
        </header>

        <ShopReveal>
          <article className="terms-page__panel">
            <div className="terms-page__meta">
              <span className="terms-page__meta-dot" aria-hidden></span>
              Last updated · {updated}
            </div>
            <div className="terms-page__sections">
              {SECTIONS.map((s) => (
                <section key={s.title} className="terms-page__section">
                  <h2>{s.title}</h2>
                  {s.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </section>
              ))}
            </div>
          </article>
        </ShopReveal>

        <ShopReveal>
          <div className="terms-page__cta">
            <p className="terms-page__cta-text">
              Questions? Visit our About page or continue shopping — we are glad you are here.
            </p>
            <div className="terms-page__cta-actions">
              <Link href="/products" className="terms-page__btn terms-page__btn--solid">
                Shop Collection
              </Link>
              <Link href="/about" className="terms-page__btn terms-page__btn--outline">
                About MEHRAA
              </Link>
            </div>
          </div>
        </ShopReveal>
      </div>
    </section>
  )
}
