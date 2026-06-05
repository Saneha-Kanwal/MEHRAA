/**
 * ============================================================================
 * FOOTER COMPONENT
 * ============================================================================
 * 
 * This component renders the website footer that appears at the bottom of every page.
 * 
 * WHAT IT CONTAINS:
 * 1. Company information and description
 * 2. Social media links (Facebook, Instagram, Twitter)
 * 3. Quick navigation links (Products, About, Terms)
 * 4. Customer service links (Order Tracking, Cart, Checkout)
 * 5. Contact information (Location, Currency, Shipping)
 * 6. Copyright notice
 * 
 * FEATURES:
 * - Responsive design (Bootstrap grid)
 * - Fade-in animation on page load
 * - Hover effects on links
 * - Consistent styling with website theme
 * 
 * IMPORTANT: This is a Server Component (no 'use client' directive)
 * It doesn't need client-side interactivity, so it's rendered on the server
 */

// Import Next.js Link component for client-side navigation
import Link from 'next/link'

/**
 * Footer Component
 * 
 * Renders the website footer with company info, links, and contact details
 * 
 * @returns {JSX.Element} Footer JSX element
 */
export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="modern-footer-glow"></div>
      <div className="container modern-footer-container">
        <div className="row g-3">
          <div className="col-lg-4 col-md-6">
            <h5 className="modern-footer-brand">MEHRAA </h5>
            <p className="modern-footer-text">
              Premium Pakistani fashion with AI-powered shopping and virtual try-on.
            </p>
          </div>
          <div className="col-lg-2 col-md-6">
            <h6 className="modern-footer-title">Explore</h6>
            <ul className="modern-footer-list">
              <li><Link href="/products">Products</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/cart">Cart</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="modern-footer-title">Support</h6>
            <ul className="modern-footer-list">
              <li><Link href="/profile/orders">Order Tracking</Link></li>
              <li><Link href="/checkout">Checkout</Link></li>
              <li><Link href="/terms">Terms</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="modern-footer-title">Info</h6>
            <ul className="modern-footer-list">
              <li>Pakistan</li>
              <li>PKR Currency</li>
              <li>Nationwide Shipping</li>
            </ul>
          </div>
        </div>

        <div className="modern-footer-bottom">
          <p>&copy; {new Date().getFullYear()} MEHRAA . All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

