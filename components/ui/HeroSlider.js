'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'

const slides = [
  {
    id: 1,
    title: 'Pakistani Summer Collection',
    subtitle: 'Latest Trends 2024',
    description: 'Discover elegant summer dresses and traditional wear',
    image: 'https://images.unsplash.com/photo-1594633313593-bab3825d0caf?w=1920&h=1080&fit=crop&q=80',
    buttonText: 'Shop Now',
    buttonLink: '/products',
  },
  {
    id: 2,
    title: 'Traditional Pakistani Wear',
    subtitle: 'Elegant & Stylish',
    description: 'Premium quality shalwar kameez and designer dresses',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1920&h=1080&fit=crop&q=80',
    buttonText: 'Explore',
    buttonLink: '/products',
  },
  {
    id: 3,
    title: 'Designer Collection',
    subtitle: 'Premium Fashion',
    description: 'Exclusive designer wear for special occasions',
    image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=1920&h=1080&fit=crop&q=80',
    buttonText: 'View Collection',
    buttonLink: '/products',
  },
]

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000) // Change slide every 5 seconds

    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const goToSlide = (index) => {
    setCurrentSlide(index)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000) // Resume auto-play after 10 seconds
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

  return (
    <div className="hero-slider position-relative" style={{ overflow: 'hidden' }}>
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`hero-slide position-absolute w-100 h-100 ${index === currentSlide ? 'active' : ''}`}
          style={{
            opacity: index === currentSlide ? 1 : 0,
            transition: 'opacity 1s ease-in-out',
            zIndex: index === currentSlide ? 2 : 1,
          }}
        >
          <div className="position-relative w-100 h-100">
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover"
              priority={index === 0}
              sizes="100vw"
              style={{ filter: 'brightness(0.6)' }}
            />
            <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center" style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.75), rgba(0,0,0,0.4), transparent)' }}>
              <div className="container">
                <div className="row">
                  <div className="col-lg-7 col-md-8">
                    <div className="hero-slide-content text-white" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.8)' }}>
                      <p className="text-uppercase mb-3 fw-bold" style={{ fontSize: '1rem', letterSpacing: '3px', color: '#ff8fb3', textShadow: '1px 1px 4px rgba(0,0,0,0.9)' }}>
                        {slide.subtitle}
                      </p>
                      <h1 className="display-3 mb-4 fw-bold" style={{ fontWeight: 800, lineHeight: 1.2, textShadow: '3px 3px 10px rgba(0,0,0,0.9)', fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
                        {slide.title}
                      </h1>
                      <p className="lead mb-4 fw-normal" style={{ fontSize: 'clamp(1rem, 2vw, 1.5rem)', textShadow: '2px 2px 6px rgba(0,0,0,0.8)', maxWidth: '600px' }}>
                        {slide.description}
                      </p>
                      <Link href={slide.buttonLink} className="btn btn-primary btn-lg fw-bold" style={{ padding: '1rem 3rem', fontSize: '1.125rem', boxShadow: '0 4px 15px rgba(255, 107, 157, 0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        {slide.buttonText}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      <button
        className="hero-slider-btn hero-slider-prev position-absolute top-50 start-0 translate-middle-y"
        onClick={prevSlide}
        style={{
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.2)',
          border: 'none',
          color: 'white',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: '1rem',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)',
          cursor: 'pointer',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        className="hero-slider-btn hero-slider-next position-absolute top-50 end-0 translate-middle-y"
        onClick={nextSlide}
        style={{
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.2)',
          border: 'none',
          color: 'white',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '1rem',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)',
          cursor: 'pointer',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Dots Indicator */}
      <div className="position-absolute bottom-0 start-50 translate-middle-x mb-4" style={{ zIndex: 10 }}>
        <div className="d-flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className="hero-slider-dot"
              style={{
                width: index === currentSlide ? '30px' : '12px',
                height: '12px',
                borderRadius: '6px',
                border: 'none',
                background: index === currentSlide ? 'white' : 'rgba(255, 255, 255, 0.5)',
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

