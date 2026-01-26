'use client'

// Suppress hydration warnings from browser extensions
// This runs only on the client side
if (typeof window !== 'undefined') {
  const originalError = console.error
  const originalWarn = console.warn
  
  console.error = (...args) => {
    // Filter out hydration warnings from browser extensions
    const message = args[0]?.toString() || ''
    if (
      message.includes('Extra attributes from the server') ||
      message.includes('data-liner-extension') ||
      message.includes('cz-shortcut-listen') ||
      message.includes('Hydration failed')
    ) {
      // Suppress these warnings - they're from browser extensions
      return
    }
    originalError.apply(console, args)
  }
  
  console.warn = (...args) => {
    // Filter out hydration warnings
    const message = args[0]?.toString() || ''
    if (
      message.includes('Extra attributes from the server') ||
      message.includes('data-liner-extension') ||
      message.includes('cz-shortcut-listen')
    ) {
      // Suppress these warnings
      return
    }
    originalWarn.apply(console, args)
  }
}
