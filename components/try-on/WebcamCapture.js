'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * ============================================================================
 * WEBCAM CAPTURE COMPONENT - ENHANCED VERSION
 * ============================================================================
 * 
 * Improved webcam capture with:
 * - Much larger camera preview (fullscreen style)
 * - Photo preview before sending
 * - Better image quality
 * - Improved capture functionality
 * - Better error handling
 */

export default function WebcamCapture({ onCapture, onBack }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [permission, setPermission] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [capturedImage, setCapturedImage] = useState(null)
  const [isSending, setIsSending] = useState(false)

  /**
   * Request camera permission and setup video stream
   */
  useEffect(() => {
    const setupCamera = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const constraints = {
          video: {
            width: { ideal: 1920, min: 640 },
            height: { ideal: 1440, min: 480 },
            facingMode: 'user',
          },
          audio: false,
        }

        const stream = await navigator.mediaDevices.getUserMedia(constraints)
        setPermission(true)

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play()
            setIsLoading(false)
          }
        }
      } catch (err) {
        console.error('Camera access error:', err)
        setPermission(false)
        setError(
          err.name === 'NotAllowedError'
            ? '🔒 Camera permission denied. Please allow camera access.'
            : '📷 Unable to access camera. Check your device settings.'
        )
        setIsLoading(false)
      }
    }

    setupCamera()

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks()
        tracks.forEach((track) => track.stop())
      }
    }
  }, [])

  /**
   * Capture photo from video stream with high quality
   */
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d', { willReadFrequently: true })

    // Set canvas to match video dimensions exactly
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Draw video frame without mirror for actual processing
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight)

    // Get the image data and convert to base64
    const imageData = canvas.toDataURL('image/jpeg', 0.95)
    setCapturedImage(imageData)
  }

  /**
   * Send captured image to parent component
   */
  const handleConfirmCapture = async () => {
    if (capturedImage) {
      setIsSending(true)
      try {
        onCapture(capturedImage)
      } catch (err) {
        console.error('Error sending capture:', err)
        setError('Failed to process image. Please try again.')
      } finally {
        setIsSending(false)
      }
    }
  }

  /**
   * Retake photo
   */
  const handleRetake = () => {
    setCapturedImage(null)
  }

  // Show captured preview
  if (capturedImage) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Preview Title */}
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '700', color: '#2c3e50' }}>
            ✨ Photo Preview
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
            Does this look good? Tap "Confirm" to try this dress on!
          </p>
        </div>

        {/* Preview Image - Much Larger */}
        <div
          style={{
            flex: 1,
            borderRadius: '16px',
            overflow: 'hidden',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
            minHeight: '400px',
          }}
        >
          <img
            src={capturedImage}
            alt="Captured preview"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <button
            onClick={handleRetake}
            disabled={isSending}
            style={{
              padding: '16px',
              backgroundColor: '#f0f0f0',
              border: '2px solid #ddd',
              borderRadius: '12px',
              cursor: isSending ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.3s',
              opacity: isSending ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              if (!isSending) {
                e.currentTarget.style.backgroundColor = '#e0e0e0'
                e.currentTarget.style.borderColor = '#999'
              }
            }}
            onMouseLeave={(e) => {
              if (!isSending) {
                e.currentTarget.style.backgroundColor = '#f0f0f0'
                e.currentTarget.style.borderColor = '#ddd'
              }
            }}
          >
            🔄 Retake
          </button>

          <button
            onClick={handleConfirmCapture}
            disabled={isSending}
            style={{
              padding: '16px',
              backgroundColor: isSending ? '#ccc' : 'var(--primary-color, #6D1818)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: isSending ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.3s',
            }}
            onMouseEnter={(e) => {
              if (!isSending) {
                e.currentTarget.style.backgroundColor = 'var(--primary-dark, #561212)'
                e.currentTarget.style.transform = 'scale(1.02)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isSending) {
                e.currentTarget.style.backgroundColor = 'var(--primary-color, #6D1818)'
                e.currentTarget.style.transform = 'scale(1)'
              }
            }}
          >
            {isSending ? '⏳ Processing...' : '✅ Confirm & Try On'}
          </button>
        </div>
      </div>
    )
  }

  // Show camera feed
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Error State */}
      {error && (
        <div
          style={{
            padding: '16px',
            backgroundColor: '#fee',
            border: '2px solid #fcc',
            borderRadius: '12px',
            color: '#c33',
            fontSize: '14px',
            fontWeight: '500',
            textAlign: 'center',
          }}
        >
          {error}
        </div>
      )}

      {/* Camera Feed - MUCH LARGER */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#000',
          borderRadius: '16px',
          overflow: 'hidden',
          flex: 1,
          minHeight: '500px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
        }}
      >
        {/* Loading State */}
        {isLoading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              color: 'white',
              fontSize: '16px',
              zIndex: 20,
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div
              style={{
                width: '60px',
                height: '60px',
                border: '4px solid rgba(255, 255, 255, 0.3)',
                borderTopColor: 'white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                📷 Accessing Camera
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>Please allow camera access</div>
            </div>
          </div>
        )}

        {/* Video Stream */}
        <video
          ref={videoRef}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
          muted
          playsInline
          autoPlay
        />

        {/* Frame Guides - Help positioning */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: '3px solid rgba(255, 107, 157, 0.4)',
            borderRadius: '16px',
            pointerEvents: 'none',
          }}
        />

        {/* Center Guide Circle */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '250px',
            height: '350px',
            border: '2px dashed rgba(255, 107, 157, 0.6)',
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        />

        {/* Instructions Overlay */}
        <div
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            right: '20px',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            textAlign: 'center',
          }}
        >
          📸 Position yourself in the frame
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <button
          onClick={onBack}
          style={{
            padding: '16px',
            backgroundColor: '#f0f0f0',
            border: '2px solid #ddd',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#e0e0e0'
            e.currentTarget.style.borderColor = '#999'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#f0f0f0'
            e.currentTarget.style.borderColor = '#ddd'
          }}
        >
          ← Back
        </button>

        <button
          onClick={handleCapture}
          disabled={!permission || isLoading}
          style={{
            padding: '16px',
            backgroundColor: permission && !isLoading ? 'var(--primary-color, #6D1818)' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: permission && !isLoading ? 'pointer' : 'not-allowed',
            fontSize: '16px',
            fontWeight: '600',
            transition: 'all 0.3s',
          }}
          onMouseEnter={(e) => {
            if (permission && !isLoading) {
              e.currentTarget.style.backgroundColor = 'var(--primary-dark, #561212)'
              e.currentTarget.style.transform = 'scale(1.02)'
            }
          }}
          onMouseLeave={(e) => {
            if (permission && !isLoading) {
              e.currentTarget.style.backgroundColor = 'var(--primary-color, #6D1818)'
              e.currentTarget.style.transform = 'scale(1)'
            }
          }}
        >
          📸 Capture Photo
        </button>
      </div>

      {/* Hidden Canvas for capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}
