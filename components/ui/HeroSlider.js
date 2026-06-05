'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

import './hero-split.css'

/** Keeps faces in frame when hero uses object-fit: cover (models sit on the right). */
const slides = [
  {
    id: 1,
    kicker: 'Festive edit',
    title: 'Elegance in Every Thread',
    description:
      'Experience the fusion of tradition and modern craft with our Festive Unstitched Collection.',
    image: '/images/hero-carousel-1.png',
    buttonText: 'Shop Collection',
    buttonAction: 'link',
    buttonLink: '/products?category=festive',
  },
  {
    id: 2,
    kicker: 'Virtual fitting room',
    title: 'Try Before You Buy',
    description:
      'Not sure about the fit? Use our AI-powered Virtual Try-On to see how it looks on you instantly.',
    image: '/images/hero-carousel-2.png',
    buttonText: 'Try It Now',
    buttonAction: 'tryOn',
  },
  {
    id: 3,
    kicker: 'AI concierge',
    title: 'Your Personal Stylist',
    description:
      'Let our AI Agent find the perfect dress for you based on your favorite color, size, and price.',
    image: '/images/hero-carousel-3.png',
    buttonText: 'Chat with AI',
    buttonAction: 'agent',
  },
]

export default function HeroSlider() {
  const router = useRouter()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  const slide = slides[currentSlide]

  useEffect(() => {
    slides.forEach((s) => {
      const img = new window.Image()
      img.src = s.image
    })
  }, [])

  useEffect(() => {
    if (!isAutoPlaying) return
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const goToSlide = (index) => {
    setCurrentSlide(index)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000)
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000)
  }

  const handlePrimaryCta = (s) => {
    if (s.buttonAction === 'tryOn') {
      try {
        sessionStorage.setItem('mehraa:focusTryOn', '1')
      } catch (_) {
        /* ignore */
      }
      router.push('/products')
      return
    }
    if (s.buttonAction === 'agent') {
      window.dispatchEvent(new CustomEvent('mehraa:open-agent-chat'))
    }
  }

  return (
    <div className="hero-slider position-relative" style={{ overflow: 'hidden' }}>
      <div
        key={slide.id}
        className="hero-full-slide hero-full-slide-active"
        style={{
          opacity: 1,
          zIndex: 2,
        }}
      >
        <div className="hero-full-inner">
          <div className="hero-full-bg" aria-hidden data-slide={slide.id}>
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="hero-full-bgImg"
              priority
              sizes="100vw"
            />
          </div>
          <div className="hero-full-scrim" aria-hidden />

          <div className="hero-full-panel">
            <div className="hero-full-copy">
              {slide.kicker ? <p className="hero-full-kicker">{slide.kicker}</p> : null}
              <h1>{slide.title}</h1>
              <p className="hero-full-desc">{slide.description}</p>
              {slide.buttonAction === 'link' && slide.buttonLink ? (
                <Link href={slide.buttonLink} className="btn btn-lg fw-semibold hero-full-cta">
                  {slide.buttonText}
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-lg fw-semibold hero-full-cta"
                  onClick={() => handlePrimaryCta(slide)}
                >
                  {slide.buttonText}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="hero-slider-btn hero-slider-prev"
        onClick={prevSlide}
        aria-label="Previous slide"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        className="hero-slider-btn hero-slider-next"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <div className="position-absolute bottom-0 start-50 translate-middle-x mb-4" style={{ zIndex: 10 }}>
        <div className="d-flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToSlide(index)}
              className="hero-slider-dot"
              style={{
                width: index === currentSlide ? '30px' : '12px',
                height: '12px',
                borderRadius: '6px',
                border: 'none',
                background: index === currentSlide ? '#fff' : 'rgba(255, 255, 255, 0.5)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
