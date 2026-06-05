import Image from 'next/image'
import Link from 'next/link'

import { ShopReveal } from '../ShopReveal'
import './about.css'

export const metadata = {
  title: 'About Us - MEHRAA',
  description:
    'MEHRAA — premium Pakistani fashion with AI shopping help, virtual try-on, and a streamlined store experience.',
}

function IconChat() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  )
}

function IconSpark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      <path d="M12 8l1.5 3.5L17 13l-3.5 1.5L12 18l-1.5-3.5L7 13l3.5-1.5L12 8z" />
    </svg>
  )
}

function IconFilter() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
  )
}

function IconHeart() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function IconCart() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <circle cx="9" cy="20" r="1" />
      <circle cx="17" cy="20" r="1" />
      <path d="M3 3h2l.4 2M7 13h10l3-8H5.4M7 13L5.4 5M7 13l-1.5 6h11" />
    </svg>
  )
}

function IconUser() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

const FEATURES = [
  {
    icon: IconChat,
    title: 'Style & size assistant',
    text: 'Use the in-site chat to explore outfits, get size guidance, and narrow down products that match what you describe.',
    href: '/products',
    linkLabel: 'Browse products',
  },
  {
    icon: IconSpark,
    title: 'Virtual try-on',
    text: 'On supported pieces, upload your photo to generate a try-on preview and compare it with your original side by side.',
    href: '/products',
    linkLabel: 'Shop with try-on',
  },
  {
    icon: IconFilter,
    title: 'Filters that match how you shop',
    text: 'On the home catalog, filter by category and color so you spend less time scrolling and more time finding the right look.',
    href: '/',
    linkLabel: 'View catalog',
  },
  {
    icon: IconHeart,
    title: 'Favorites',
    text: 'Save products you love from the grid and open your favorites list whenever you are ready to decide.',
    href: '/favorites',
    linkLabel: 'Open favorites',
  },
  {
    icon: IconCart,
    title: 'Cart & checkout',
    text: 'Add items to your cart and move through checkout in a clear, step-by-step flow built for this store.',
    href: '/cart',
    linkLabel: 'Go to cart',
  },
  {
    icon: IconUser,
    title: 'Profile & orders',
    text: 'When you have an account, manage your profile and review order history from your dashboard.',
    href: '/profile',
    linkLabel: 'Your profile',
  },
]

export default function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-page__hero">
        <div className="about-page__hero-inner">
          <p className="about-page__kicker">Pakistani fashion, thoughtfully digital</p>
          <h1 className="about-page__title">About MEHRAA</h1>
          <p className="about-page__lead">
            MEHRAA is a premium Pakistani fashion storefront that pairs curated pieces with tools you can actually use
            today—smart discovery, virtual try-on, and a calm path from browse to buy.
          </p>
          <Link className="about-page__hero-cta" href="/products">
            Explore the collection
          </Link>
        </div>
      </section>

      <ShopReveal>
        <section className="about-page__story">
          <div className="about-page__story-grid">
            <div>
              <h2>Why we built this experience</h2>
              <p>
                Shopping for unstitched and ready-to-wear should feel as considered as the craft behind the clothes. We
                focus on clear product presentation, honest filters, and assistive features that respect your time.
              </p>
              <p>
                Whether you are dressing for Eid, a wedding, or everyday elegance, MEHRAA is designed to help you compare
                options, preview looks on yourself where try-on is available, and check out with confidence.
              </p>
            </div>
            <div className="about-page__story-visual">
              <Image
                src="/images/hero-carousel-1.png"
                alt="MEHRAA collection styling"
                fill
                sizes="(max-width: 900px) 100vw, 45vw"
                priority
              />
              <div className="about-page__story-badge">
                In-store mood, online clarity — the same maroon palette and typography you see across MEHRAA.
              </div>
            </div>
          </div>
        </section>
      </ShopReveal>

      <section className="about-page__features">
        <div className="about-page__features-inner">
          <ShopReveal>
            <div className="about-page__section-head">
              <h2>What you can do on MEHRAA</h2>
              <p>Everything below is live in this website — no placeholder promises, just the tools and flows we ship.</p>
            </div>
          </ShopReveal>

          <div className="about-page__feature-grid">
            {FEATURES.map((f, i) => {
              const Ico = f.icon
              return (
                <ShopReveal key={f.title} style={{ transitionDelay: `${i * 0.05}s` }}>
                  <article className="about-page__card">
                    <div className="about-page__card-icon" aria-hidden>
                      <Ico />
                    </div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                    <Link href={f.href} className="about-page__card-link">
                      {f.linkLabel} →
                    </Link>
                  </article>
                </ShopReveal>
              )
            })}
          </div>
        </div>
      </section>

      <ShopReveal>
        <section className="about-page__cta">
          <div className="about-page__cta-box">
            <h2>Ready to find your next look?</h2>
            <p>Start from the catalog, save favorites, try on where available, and check out when you are happy.</p>
            <div className="about-page__cta-actions">
              <Link href="/products" className="about-page__btn-primary">
                Shop products
              </Link>
              <Link href="/terms" className="about-page__btn-ghost">
                Terms &amp; conditions
              </Link>
            </div>
          </div>
        </section>
      </ShopReveal>
    </div>
  )
}
