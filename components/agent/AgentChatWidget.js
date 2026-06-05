/**
 * ============================================================================
 * AI AGENT CHAT WIDGET COMPONENT
 * ============================================================================
 * 
 * This component provides a floating chat button that opens the AI shopping assistant.
 * 
 * WHAT IT DOES:
 * 1. Displays a floating chat button in the bottom-right corner
 * 2. Opens/closes the chat window when clicked
 * 3. Provides smooth animations and hover effects
 * 4. Matches the website's pink color theme
 * 
 * FEATURES:
 * - Floating button with pink gradient background
 * - Smooth animations (float, bounce, hover effects)
 * - Fixed position (always visible)
 * - High z-index (appears above other content)
 * - Accessible (aria-label for screen readers)
 * 
 * IMPORTANT: This is a Client Component because it uses React hooks (useState)
 * and handles user interactions (click, hover).
 */

// 'use client' directive tells Next.js this is a Client Component
'use client'

// Import React useState hook for managing component state
import { useState, useEffect } from 'react'

// Import AgentChatWindow component (the actual chat interface)
import AgentChatWindow from './AgentChatWindow'

/**
 * AgentChatWidget Component
 * 
 * Floating chat button that toggles the AI shopping assistant window
 * 
 * @returns {JSX.Element} Floating button and chat window
 */
export default function AgentChatWidget() {
  /**
   * ========================================================================
   * STATE MANAGEMENT
   * ========================================================================
   */
  
  /**
   * isOpen State
   * 
   * Tracks whether the chat window is open or closed
   * - false: Chat window is closed, show floating button
   * - true: Chat window is open, hide floating button
   * 
   * We use useState to manage this state
   * When state changes, React re-renders the component
   */
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const onOpen = () => setIsOpen(true)
    window.addEventListener('mehraa:open-agent-chat', onOpen)
    return () => window.removeEventListener('mehraa:open-agent-chat', onOpen)
  }, [])

  /**
   * ========================================================================
   * JSX RENDER
   * ========================================================================
   */
  return (
    <>
      {/* Floating Chat Button - Only shown when chat window is closed */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)} // Open chat window when clicked
          className="elegance-chat-toggle" // CSS class for styling
          aria-label="Open Style & Size Assistant" // Accessibility label for screen readers
          style={{
            // Position: Fixed to bottom-right corner, always visible
            position: 'fixed',
            bottom: '20px', // 20px from bottom
            right: '20px',  // 20px from right
            
            // Size: Circular button
            width: '60px',
            height: '60px',
            borderRadius: '50%', // Makes it circular
            
            // Styling: Pink gradient background matching website theme
            background: 'linear-gradient(135deg, var(--primary-color, #6D1818) 0%, var(--primary-dark, #561212) 100%)',
            color: 'white', // White icon color
            border: 'none', // No border
            
            // Shadow: Pink shadow for depth
            boxShadow: '0 8px 24px rgba(255, 107, 157, 0.4)',
            
            // Interaction
            cursor: 'pointer', // Pointer cursor on hover
            
            // Layering: High z-index to appear above other content
            zIndex: 1000,
            
            // Layout: Center icon using flexbox
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px', // Icon size
            
            // Animations
            transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)', // Smooth transitions
            animation: 'float 3s ease-in-out infinite, bounceIn 0.6s ease-out' // Continuous float + entrance animation
          }}
          /**
           * Hover Effect - Mouse Enter
           * 
           * When user hovers over the button:
           * - Lighten the gradient (lighter pink)
           * - Scale up and move up slightly (1.15x scale, -5px up)
           * - Increase shadow intensity
           * 
           * This provides visual feedback that the button is interactive
           */
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, var(--primary-light, #8f2c2c) 0%, var(--primary-color, #6D1818) 100%)'
            e.currentTarget.style.transform = 'scale(1.15) translateY(-5px)' // Scale up and lift
            e.currentTarget.style.boxShadow = '0 12px 32px rgba(255, 107, 157, 0.6)' // Stronger shadow
          }}
          /**
           * Hover Effect - Mouse Leave
           * 
           * When user stops hovering:
           * - Return to original gradient
           * - Return to original size and position
           * - Return to original shadow
           * 
           * This smoothly transitions back to the default state
           */
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, var(--primary-color, #6D1818) 0%, var(--primary-dark, #561212) 100%)'
            e.currentTarget.style.transform = 'scale(1) translateY(0)' // Original size and position
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 157, 0.4)' // Original shadow
          }}
        >
          {/* Chat Icon - SVG icon representing a chat bubble */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      )}

      {/* Chat Window - Only shown when isOpen is true */}
      {/* When user clicks the button, isOpen becomes true and this component renders */}
      {isOpen && (
        <AgentChatWindow onClose={() => setIsOpen(false)} />
        // onClose prop: Function to close the chat window
        // When called, it sets isOpen to false, which hides the window and shows the button again
      )}
    </>
  )
}
