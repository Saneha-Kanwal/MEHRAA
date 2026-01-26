export const metadata = {
  title: 'Terms & Conditions - Elegance Boutique',
  description: 'Terms and conditions for shopping at Elegance Boutique',
}

export default function TermsPage() {
  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h1 className="display-4 mb-4 text-center">Terms & Conditions</h1>
          
          <div className="card shadow-sm mb-4">
            <div className="card-body p-5">
              <p className="text-muted mb-4">
                <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>

              <h2 className="h3 mb-3">1. Acceptance of Terms</h2>
              <p>
                By accessing and using Elegance Boutique's website and services, you accept and agree to be bound by 
                the terms and conditions set forth below. If you do not agree to these terms, please do not use our services.
              </p>

              <h2 className="h3 mt-4 mb-3">2. Account Registration</h2>
              <p>
                To make a purchase, you must create an account by providing accurate and complete information. 
                You are responsible for maintaining the confidentiality of your account credentials and for all 
                activities that occur under your account.
              </p>

              <h2 className="h3 mt-4 mb-3">3. Products and Pricing</h2>
              <p>
                All products are subject to availability. We reserve the right to discontinue any product at any time. 
                Prices are displayed in Pakistani Rupees (PKR) and are subject to change without notice. 
                Sale prices are valid for the duration specified or until stock runs out.
              </p>

              <h2 className="h3 mt-4 mb-3">4. Orders and Payment</h2>
              <p>
                All orders are subject to product availability and acceptance by Elegance Boutique. 
                We currently accept Cash on Delivery (COD) as the only payment method. Payment is due upon delivery 
                of your order. By placing an order, you agree to pay the total amount including product prices and 
                shipping charges as displayed at checkout.
              </p>

              <h2 className="h3 mt-4 mb-3">5. Shipping and Delivery</h2>
              <p>
                We deliver to addresses within Pakistan only. Shipping charges are calculated and displayed at checkout. 
                Delivery times are estimates and may vary based on location and circumstances beyond our control. 
                You are responsible for providing accurate delivery information.
              </p>

              <h2 className="h3 mt-4 mb-3">6. Order Confirmation</h2>
              <p>
                After placing an order, you will receive an order confirmation through our website. 
                You are responsible for confirming delivery once you receive your order. 
                If you do not receive your order or have concerns, please contact us promptly.
              </p>

              <h2 className="h3 mt-4 mb-3">7. Product Information</h2>
              <p>
                We strive to provide accurate product descriptions, images, and information. However, we do not warrant 
                that product descriptions, colors, or other content is completely accurate, complete, reliable, current, 
                or error-free. Product images are for illustrative purposes and may not reflect the exact appearance of the item.
              </p>

              <h2 className="h3 mt-4 mb-3">8. Stock Availability</h2>
              <p>
                Products are subject to stock availability. If an item becomes unavailable after you place an order, 
                we will notify you and provide options for replacement or cancellation of that item.
              </p>

              <h2 className="h3 mt-4 mb-3">9. User Responsibilities</h2>
              <p>
                You agree to use our services only for lawful purposes and in accordance with these Terms & Conditions. 
                You are responsible for ensuring that your account information is accurate and up-to-date.
              </p>

              <h2 className="h3 mt-4 mb-3">10. Limitation of Liability</h2>
              <p>
                Elegance Boutique shall not be liable for any indirect, incidental, special, or consequential damages 
                arising out of or in connection with your use of our services or products.
              </p>

              <h2 className="h3 mt-4 mb-3">11. Changes to Terms</h2>
              <p>
                We reserve the right to modify these Terms & Conditions at any time. Changes will be effective immediately 
                upon posting on our website. Your continued use of our services after changes are posted constitutes 
                your acceptance of the modified terms.
              </p>

              <h2 className="h3 mt-4 mb-3">12. Contact Information</h2>
              <p className="mb-0">
                If you have any questions about these Terms & Conditions, please contact us through our website 
                or customer service channels.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

