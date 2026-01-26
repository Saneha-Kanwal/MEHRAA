/**
 * ============================================================================
 * ROOT LAYOUT COMPONENT
 * ============================================================================
 * 
 * This is the root layout component for the entire Next.js application.
 * It wraps all pages and provides the basic HTML structure.
 * 
 * WHAT IT DOES:
 * 1. Sets up the HTML document structure (<html>, <body>)
 * 2. Imports global CSS styles
 * 3. Sets up error handling
 * 4. Renders common components (Header, Footer, AI Agent Widget)
 * 5. Wraps page content in a <main> tag
 * 
 * IMPORTANT: This component is rendered on every page, so it's the perfect
 * place to add components that should appear on all pages (like navigation,
 * footer, and the AI chat widget).
 */

// Import global CSS styles
// This file contains all the global styles, animations, and theme variables
import './globals.css'

// Import error handler
// This sets up global error handling for the application
import './error-handler'

// Import layout components
// Header: Contains navigation bar and logo
import Header from '../components/layout/Header'

// Footer: Contains footer links and information
import Footer from '../components/layout/Footer'

// BootstrapScript: Loads Bootstrap CSS framework
// Bootstrap provides responsive grid system and UI components
import BootstrapScript from '../components/ui/BootstrapScript'

// AgentChatWidget: AI shopping assistant widget
// This appears on all pages as a floating chat button
import AgentChatWidget from '../components/agent/AgentChatWidget'

// ThemeInit: Initializes theme from localStorage to prevent FOUC
import ThemeInit from '../components/ui/ThemeInit'

/**
 * Metadata for the application
 * This is used by Next.js for SEO and social media sharing
 * 
 * - title: The page title that appears in the browser tab
 * - description: The meta description used by search engines
 */
export const metadata = {
  title: 'Elegance Boutique - Women\'s Clothing',
  description: 'Shop the latest women\'s fashion at Elegance Boutique. Summer and Winter collections available.',
}

/**
 * RootLayout Component
 * 
 * This is the main layout component that wraps all pages.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - The page content to be rendered
 * @returns {JSX.Element} The root layout with all common components
 */
export default function RootLayout({ children }) {
  // HTML root element - lang="en" sets language to English for accessibility, suppressHydrationWarning prevents React hydration warnings
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Body element - suppressHydrationWarning prevents hydration warnings, className="animated-body" adds CSS class for body animations */}
      <body suppressHydrationWarning className="animated-body">
        {/* ThemeInit Component - Initializes theme from localStorage on client side to prevent FOUC */}
        <ThemeInit />
        {/* Bootstrap Script Component - Loads Bootstrap CSS framework for responsive design utilities and UI components */}
        <BootstrapScript />
        
        {/* Header Component - Renders the navigation bar, logo, and user menu at the top of every page */}
        <Header />
        
        {/* Main Content Area - min-vh-100 makes main area at least 100% viewport height, animated-main adds page transition animations, {children} is where page content is rendered */}
        <main className="min-vh-100 animated-main">
          {children}
        </main>
        
        {/* Footer Component - Renders the footer with links and information at the bottom of every page */}
        <Footer />
        
        {/* AI Agent Chat Widget - Renders the floating AI shopping assistant button that appears on all pages (usually bottom-right) */}
        <AgentChatWidget />
      </body>
    </html>
  )
}

