import Image from 'next/image'

export const metadata = {
  title: 'About Us - Elegance Boutique',
  description: 'Learn more about Elegance Boutique, your trusted destination for women\'s fashion in Pakistan',
}

export default function AboutPage() {
  return (
    <section className="section" style={{ paddingTop: '3rem', paddingBottom: '4rem' }}>
      <div className="container">
        {/* Hero Section */}
        <div className="text-center mb-5">
          <h1 className="display-3 fw-bold mb-3" style={{ 
            color: 'var(--text-primary)',
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 700
          }}>
            About Elegance Boutique
          </h1>
          <p className="lead" style={{ 
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            color: 'var(--text-secondary)',
            maxWidth: '700px',
            margin: '0 auto'
          }}>
            Your trusted destination for elegant women's fashion in Pakistan
          </p>
        </div>

        {/* Main Content */}
        <div className="row g-5 mb-5">
          {/* Welcome Section */}
          <div className="col-lg-6">
            <div className="card shadow-lg border-0 h-100" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div className="card-body p-4 p-md-5">
                <h2 className="h3 fw-bold mb-4" style={{ 
                  color: 'var(--primary-color)',
                  fontSize: '1.75rem'
                }}>
                  Welcome to Elegance Boutique
                </h2>
                <p className="mb-4" style={{ 
                  fontSize: '1.0625rem',
                  lineHeight: 1.8,
                  color: 'var(--text-secondary)'
                }}>
                  At Elegance Boutique, we believe that every woman deserves to feel confident, beautiful, and stylish. 
                  We are a premier online destination for women's fashion in Pakistan, offering a curated collection 
                  of high-quality clothing that combines contemporary trends with timeless elegance.
                </p>
                <p style={{ 
                  fontSize: '1.0625rem',
                  lineHeight: 1.8,
                  color: 'var(--text-secondary)'
                }}>
                  Our mission is to provide Pakistani women with access to fashionable, affordable, and high-quality 
                  clothing that reflects their unique style and personality. We strive to make shopping for women's 
                  fashion convenient, enjoyable, and accessible to everyone across Pakistan.
                </p>
              </div>
            </div>
          </div>

          {/* Image Section */}
          <div className="col-lg-6">
            <div className="position-relative" style={{ 
              height: '100%',
              minHeight: '400px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              background: 'var(--bg-light)'
            }}>
              <Image
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=90"
                alt="Elegance Boutique Fashion"
                fill
                className="object-fit-cover"
                sizes="(max-width: 992px) 100vw, 50vw"
                style={{ borderRadius: 'var(--radius-lg)' }}
              />
            </div>
          </div>
        </div>

        {/* What We Offer */}
        <div className="row g-4 mb-5">
          <div className="col-12">
            <div className="card shadow-lg border-0" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div className="card-body p-4 p-md-5">
                <h2 className="h3 fw-bold mb-4 text-center" style={{ 
                  color: 'var(--text-primary)',
                  fontSize: '1.75rem'
                }}>
                  What We Offer
                </h2>
                <p className="text-center mb-4" style={{ 
                  fontSize: '1.0625rem',
                  color: 'var(--text-secondary)',
                  maxWidth: '800px',
                  margin: '0 auto 2rem'
                }}>
                  Elegance Boutique features a carefully selected range of women's clothing, designed to meet 
                  the diverse fashion needs of modern Pakistani women.
                </p>
                
                <div className="row g-4">
                  <div className="col-md-6">
                    <div className="d-flex align-items-start gap-3">
                      <div style={{ 
                        width: '60px',
                        height: '60px',
                        borderRadius: 'var(--radius-full)',
                        background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <span style={{ fontSize: '1.5rem' }}>☀️</span>
                      </div>
                      <div>
                        <h4 className="fw-bold mb-2" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                          Summer Collection
                        </h4>
                        <p style={{ 
                          fontSize: '1rem',
                          lineHeight: 1.7,
                          color: 'var(--text-secondary)',
                          margin: 0
                        }}>
                          Light, breezy, and comfortable outfits perfect for the warm months. 
                          Stay cool and stylish with our summer essentials.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <div className="d-flex align-items-start gap-3">
                      <div style={{ 
                        width: '60px',
                        height: '60px',
                        borderRadius: 'var(--radius-full)',
                        background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <span style={{ fontSize: '1.5rem' }}>❄️</span>
                      </div>
                      <div>
                        <h4 className="fw-bold mb-2" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                          Winter Collection
                        </h4>
                        <p style={{ 
                          fontSize: '1rem',
                          lineHeight: 1.7,
                          color: 'var(--text-secondary)',
                          margin: 0
                        }}>
                          Warm, cozy, and stylish apparel to keep you comfortable during the colder season. 
                          Premium quality fabrics for ultimate comfort.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                  <p style={{ 
                    fontSize: '1rem',
                    lineHeight: 1.7,
                    color: 'var(--text-secondary)',
                    margin: 0,
                    textAlign: 'center'
                  }}>
                    Each piece in our collection is chosen for its quality, style, and value. We offer a variety of sizes 
                    (S, M, L, XL) and multiple color options to ensure you find the perfect fit and style that matches your preferences.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Commitment */}
        <div className="row g-4 mb-5">
          <div className="col-lg-4">
            <div className="card shadow-lg border-0 h-100 text-center" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div className="card-body p-4 p-md-5">
                <div style={{ 
                  width: '80px',
                  height: '80px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem'
                }}>
                  <span style={{ fontSize: '2rem' }}>💎</span>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                  Quality First
                </h4>
                <p style={{ 
                  fontSize: '1rem',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  margin: 0
                }}>
                  We carefully select each item for its premium quality and durability, ensuring your satisfaction.
                </p>
              </div>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="card shadow-lg border-0 h-100 text-center" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div className="card-body p-4 p-md-5">
                <div style={{ 
                  width: '80px',
                  height: '80px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem'
                }}>
                  <span style={{ fontSize: '2rem' }}>🚚</span>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                  Nationwide Delivery
                </h4>
                <p style={{ 
                  fontSize: '1rem',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  margin: 0
                }}>
                  We serve customers across Pakistan with reliable and prompt delivery services.
                </p>
              </div>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="card shadow-lg border-0 h-100 text-center" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div className="card-body p-4 p-md-5">
                <div style={{ 
                  width: '80px',
                  height: '80px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem'
                }}>
                  <span style={{ fontSize: '2rem' }}>💳</span>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                  Cash on Delivery
                </h4>
                <p style={{ 
                  fontSize: '1rem',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  margin: 0
                }}>
                  Convenient COD payment options available for your peace of mind and ease of shopping.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="card contact-section-card shadow-lg border-0" style={{ 
          borderRadius: 'var(--radius-lg)', 
          overflow: 'hidden', 
          minHeight: '200px'
        }}>
          <div className="card-body p-4 p-md-5 text-center">
            <h2 className="h3 fw-bold mb-3" style={{ 
              fontSize: '1.75rem', 
              color: '#ffffff',
              fontWeight: 700
            }}>
              Get in Touch
            </h2>
            <p style={{ 
              fontSize: '1.0625rem',
              lineHeight: 1.8,
              marginBottom: '2rem',
              color: '#ffffff',
              opacity: 0.95
            }}>
              If you have any questions, concerns, or feedback, please don't hesitate to reach out to us. 
              We value your input and are always looking for ways to improve our service and product offerings.
            </p>
            <p style={{ 
              fontSize: '1rem',
              lineHeight: 1.7,
              margin: 0,
              color: '#ffffff',
              opacity: 0.95
            }}>
              Thank you for choosing Elegance Boutique. We look forward to helping you express your unique style 
              and feel confident in every outfit you wear.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
