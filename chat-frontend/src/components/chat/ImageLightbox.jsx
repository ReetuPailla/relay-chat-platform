/**
 * ImageLightbox.jsx
 *
 * Full-screen overlay for viewing images.
 * Close: click backdrop, press Esc, or click ✕
 * Download: click the download button
 *
 * Usage:
 *   <ImageLightbox src="/api/files/abc123" filename="photo.jpg" onClose={() => setOpen(false)} />
 */
import { useEffect, useCallback } from 'react'
import { fileApi } from '@/api/fileApi'

export default function ImageLightbox({ src, filename, onClose }) {
  // Close on Escape key
  const handleKey = useCallback((e) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [handleKey])

  const handleDownload = () => {
    // Force browser download (not inline render)
    const a = document.createElement('a')
    a.href = fileApi.downloadUrl(src.split('/').pop())
    a.download = filename || 'image'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    /* Backdrop — clicking outside the image closes */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      {/* Stop propagation so clicking the image itself doesn't close */}
      <div
        className="relative max-w-5xl max-h-screen p-4 flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between w-full px-1">
          <span
            className="text-sm truncate max-w-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            {filename}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{
                background: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border)',
              }}
              title="Download"
            >
              <DownloadIcon />
              Download
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors"
              style={{
                background: 'var(--bg-elevated)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
              title="Close (Esc)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Image */}
        <img
          src={src}
          alt={filename}
          className="rounded-2xl object-contain"
          style={{
            maxWidth: '90vw',
            maxHeight: 'calc(90vh - 80px)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
          }}
        />
      </div>
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
    </svg>
  )
}
