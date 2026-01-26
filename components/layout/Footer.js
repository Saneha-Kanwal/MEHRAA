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
  // Footer Container - fade-in: CSS class for fade-in animation, background: Uses CSS variable for secondary color, animation: Fade-in animation on page load
  return (
    <footer className="fade-in" style={{ background: 'var(--secondary-color)', color: 'white', marginTop: 'var(--spacing-xl)', animation: 'fadeIn 0.8s ease-out' }}>
      {/* Container: Bootstrap container for responsive width */}
      <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-md)' }}>
        {/* Bootstrap Row: Grid layout for footer sections */}
        <div className="row g-4">
          {/* Column 1: Company Information and Social Media */}
          {/* col-lg-4: 4 columns on large screens, col-md-6: 6 columns on medium screens */}
          <div className="col-lg-4 col-md-6 mb-4">
            {/* Company Name */}
            <h5 style={{ color: 'white', marginBottom: '1rem', fontWeight: 600, fontSize: '1.25rem' }}>
              Elegance Boutique
            </h5>
            {/* Company Description */}
            <p style={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.8, marginBottom: '1rem' }}>
              Your trusted destination for women's fashion in Pakistan. We offer premium quality clothing with elegance and style.
            </p>
            {/* Social Media Links */}
            {/* d-flex gap-3: Flexbox layout with gap between icons */}
            <div className="d-flex gap-3">
              {/* Facebook Link */}
              <a href="#" style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.25rem', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-social-link">
                <i className="bi bi-facebook"></i>
              </a>
              {/* Instagram Link */}
              <a href="#" style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.25rem', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-social-link">
                <i className="bi bi-instagram"></i>
              </a>
              {/* Twitter Link */}
              <a href="#" style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.25rem', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-social-link">
                <i className="bi bi-twitter"></i>
              </a>
            </div>
          </div>
          {/* Column 2: Quick Navigation Links */}
          {/* col-lg-2: 2 columns on large screens, col-md-6: 6 columns on medium screens */}
          <div className="col-lg-2 col-md-6 mb-4">
            {/* Section Title */}
            <h5 style={{ color: 'white', marginBottom: '1rem', fontWeight: 600, fontSize: '1rem' }}>
              Quick Links
            </h5>
            {/* Navigation Links List */}
            {/* list-unstyled: Removes default list styling */}
            <ul className="list-unstyled" style={{ lineHeight: 2.5 }}>
              {/* Products Link */}
              <li>
                <Link href="/products" style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-link">
                  Products
                </Link>
              </li>
              {/* About Us Link */}
              <li>
                <Link href="/about" style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-link">
                  About Us
                </Link>
              </li>
              {/* Terms & Conditions Link */}
              <li>
                <Link href="/terms" style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-link">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Column 3: Customer Service Links */}
          {/* col-lg-3: 3 columns on large screens, col-md-6: 6 columns on medium screens */}
          <div className="col-lg-3 col-md-6 mb-4">
            {/* Section Title */}
            <h5 style={{ color: 'white', marginBottom: '1rem', fontWeight: 600, fontSize: '1rem' }}>
              Customer Service
            </h5>
            {/* Customer Service Links List */}
            <ul className="list-unstyled" style={{ lineHeight: 2.5 }}>
              {/* Order Tracking Link */}
              <li>
                <Link href="/profile/orders" style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-link">
                  Order Tracking
                </Link>
              </li>
              {/* Shopping Cart Link */}
              <li>
                <Link href="/cart" style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-link">
                  Shopping Cart
                </Link>
              </li>
              {/* Checkout Link */}
              <li>
                <Link href="/checkout" style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', transition: 'color var(--transition-fast)' }} className="footer-link">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Column 4: Contact Information */}
          {/* col-lg-3: 3 columns on large screens, col-md-6: 6 columns on medium screens */}
          <div className="col-lg-3 col-md-6 mb-4">
            {/* Section Title */}
            <h5 style={{ color: 'white', marginBottom: '1rem', fontWeight: 600, fontSize: '1rem' }}>
              Contact Info
            </h5>
            {/* Contact Information List */}
            <ul className="list-unstyled" style={{ lineHeight: 2, color: 'rgba(255, 255, 255, 0.8)' }}>
              {/* Location */}
              <li style={{ marginBottom: '0.75rem' }}>
                <strong>Location:</strong> Pakistan
              </li>
              {/* Currency */}
              <li style={{ marginBottom: '0.75rem' }}>
                <strong>Currency:</strong> PKR (Pakistani Rupee)
              </li>
              {/* Shipping Information */}
              <li style={{ marginBottom: '0.75rem' }}>
                <strong>Shipping:</strong> Nationwide
              </li>
            </ul>
          </div>
        </div>
        
        {/* Horizontal Divider */}
        {/* Separates main footer content from copyright */}
        <hr style={{ borderColor: 'rgba(255, 255, 255, 0.2)', margin: '2rem 0 1rem' }} />
        
        {/* Copyright Section */}
        {/* text-center: Centers the copyright text */}
        <div className="text-center" style={{ color: 'rgba(255, 255, 255, 0.7)', paddingTop: '1rem' }}>
          <p className="mb-0">
            {/* Copyright Symbol and Dynamic Year */}
            {/* new Date().getFullYear() gets the current year (e.g., 2024) */}
            &copy; {new Date().getFullYear()} Elegance Boutique. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

