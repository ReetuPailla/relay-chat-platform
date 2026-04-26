import { useState } from 'react'
import { fileApi } from '@/api/fileApi'
import { useBlobUrl } from '@/hooks/useBlobUrl'

/**
 * Renders the file portion of a message bubble.
 * ALL file access is done through axios (JWT) — never raw href links.
 * category: IMAGE | VIDEO | AUDIO | PDF | OTHER
 */
export default function FileMessageBubble({ message, isMine }) {
  const { fileAttachmentId, fileCategory, originalFilename, contentType, sizeHuman } = message
  if (!fileAttachmentId) return null

  const onDownload = () => fileApi.download(fileAttachmentId, originalFilename)
  const onOpen     = () => fileApi.open(fileAttachmentId, originalFilename)

  switch (fileCategory) {
    case 'IMAGE':
      return <ImagePreview id={fileAttachmentId} filename={originalFilename}
                           isMine={isMine} onDownload={onDownload} />
    case 'VIDEO':
      return <VideoPreview id={fileAttachmentId} filename={originalFilename}
                           sizeHuman={sizeHuman} isMine={isMine} onDownload={onDownload} />
    case 'AUDIO':
      return <AudioPreview id={fileAttachmentId} filename={originalFilename}
                           sizeHuman={sizeHuman} contentType={contentType} onDownload={onDownload} />
    case 'PDF':
      return <PdfPreview filename={originalFilename} sizeHuman={sizeHuman}
                         isMine={isMine} onOpen={onOpen} onDownload={onDownload} />
    default:
      return <GenericFile filename={originalFilename} sizeHuman={sizeHuman}
                          contentType={contentType} isMine={isMine} onDownload={onDownload} />
  }
}

// ── IMAGE ─────────────────────────────────────────────────

function ImagePreview({ id, filename, isMine, onDownload }) {
  const { src, loading, error } = useBlobUrl(id)
  const [lightbox, setLightbox] = useState(false)

  return (
    <>
      <div className="relative group rounded-xl overflow-hidden cursor-pointer"
           style={{ maxWidth: '280px' }}
           onClick={() => !error && src && setLightbox(true)}>

        {loading && (
          <div className="flex items-center justify-center rounded-xl"
               style={{ width: 200, height: 140, background: 'var(--bg-elevated)' }}>
            <Spinner />
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-2 p-4 rounded-xl"
               style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
            <span className="text-2xl">🖼</span>
            <span className="text-xs">Image unavailable</span>
          </div>
        )}

        {src && !error && (
          <img src={src} alt={filename}
               className="rounded-xl object-cover"
               style={{ display: 'block', maxWidth: '280px', maxHeight: '320px' }} />
        )}

        {src && !error && (
          <div className="absolute inset-0 flex items-end justify-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e) => { e.stopPropagation(); onDownload() }}
                    className="text-xs px-2 py-1 rounded-lg"
                    style={{ background: 'rgba(0,0,0,0.65)', color: 'white' }}>
              ↓ Save
            </button>
          </div>
        )}
      </div>

      {lightbox && src && (
        <Lightbox src={src} filename={filename}
                  onClose={() => setLightbox(false)}
                  onDownload={onDownload} />
      )}
    </>
  )
}

// ── VIDEO ─────────────────────────────────────────────────

function VideoPreview({ id, filename, sizeHuman, isMine, onDownload }) {
  const { src, loading, error } = useBlobUrl(id)

  return (
    <div style={{ maxWidth: '300px' }}>
      {loading && <div className="rounded-xl flex items-center justify-center"
                       style={{ width: 280, height: 160, background: 'var(--bg-elevated)' }}>
        <Spinner /></div>}
      {error && <div className="text-xs py-2" style={{ color: 'var(--text-muted)' }}>Video unavailable</div>}
      {src && (
        <video src={src} controls preload="metadata" className="rounded-xl w-full"
               style={{ maxHeight: '240px', background: '#000' }} />
      )}
      <div className="flex items-center justify-between pt-1.5 px-0.5">
        <span className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
          {filename}{sizeHuman ? ` · ${sizeHuman}` : ''}
        </span>
        <button onClick={onDownload} className="text-xs ml-2 shrink-0"
                style={{ color: isMine ? 'rgba(255,255,255,0.7)' : 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
          ↓
        </button>
      </div>
    </div>
  )
}

// ── AUDIO ─────────────────────────────────────────────────

function AudioPreview({ id, filename, sizeHuman, contentType, onDownload }) {
  const { src, loading } = useBlobUrl(id)

  return (
    <div className="rounded-xl p-3 space-y-2"
         style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', minWidth: '220px' }}>
      <div className="flex items-center gap-2">
        <span className="text-lg">🎵</span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium truncate">{filename}</p>
          {sizeHuman && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sizeHuman}</p>}
        </div>
        <button onClick={onDownload}
                className="shrink-0 text-xs px-2 py-1 rounded-lg"
                style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: 'none', cursor: 'pointer' }}>
          ↓
        </button>
      </div>
      {src && <audio src={src} controls className="w-full h-8" style={{ accentColor: 'var(--accent)' }} />}
      {loading && <div className="flex justify-center"><Spinner /></div>}
    </div>
  )
}

// ── PDF ───────────────────────────────────────────────────

function PdfPreview({ filename, sizeHuman, isMine, onOpen, onDownload }) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-3"
         style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', minWidth: '220px', maxWidth: '280px' }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm"
           style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
        PDF
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{filename}</p>
        {sizeHuman && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sizeHuman} · PDF</p>}
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button onClick={onOpen}
                className="text-xs px-2 py-1 rounded-lg"
                style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: 'none', cursor: 'pointer' }}>
          View
        </button>
        <button onClick={onDownload}
                className="text-xs px-2 py-1 rounded-lg"
                style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer' }}>
          Save
        </button>
      </div>
    </div>
  )
}

// ── GENERIC FILE ──────────────────────────────────────────

function GenericFile({ filename, sizeHuman, contentType, isMine, onDownload }) {
  const ext  = filename?.split('.').pop()?.toUpperCase() || 'FILE'
  const icon = fileIcon(contentType)

  return (
    <div className="flex items-center gap-3 rounded-xl p-3"
         style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', minWidth: '200px', maxWidth: '280px' }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-lg"
           style={{ background: 'var(--accent-dim)' }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{filename}</p>
        {sizeHuman && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sizeHuman} · {ext}</p>}
      </div>
      <button onClick={onDownload}
              className="text-xs px-2 py-1.5 rounded-lg shrink-0 font-medium"
              style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}>
        ↓
      </button>
    </div>
  )
}

// ── LIGHTBOX ──────────────────────────────────────────────

function Lightbox({ src, filename, onClose, onDownload }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: 'rgba(0,0,0,0.92)' }}
         onClick={onClose}>
      <button className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-white"
              style={{ background: 'rgba(255,255,255,0.1)' }}
              onClick={onClose}>✕</button>
      <button onClick={(e) => { e.stopPropagation(); onDownload() }}
              className="absolute top-4 left-4 text-sm px-4 py-2 rounded-full text-white"
              style={{ background: 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer' }}>
        ↓ Download
      </button>
      <img src={src} alt={filename} onClick={(e) => e.stopPropagation()}
           className="max-w-full max-h-full rounded-xl object-contain"
           style={{ maxHeight: 'calc(100vh - 80px)' }} />
      <p className="absolute bottom-4 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
        {filename}
      </p>
    </div>
  )
}

// ── HELPERS ───────────────────────────────────────────────

function fileIcon(contentType = '') {
  if (contentType.startsWith('image/'))   return '🖼'
  if (contentType.startsWith('video/'))   return '🎥'
  if (contentType.startsWith('audio/'))   return '🎵'
  if (contentType === 'application/pdf')  return '📄'
  if (contentType.includes('zip'))        return '🗜'
  if (contentType.startsWith('text/'))    return '📝'
  return '📎'
}

function Spinner() {
  return (
    <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="var(--border)" strokeWidth="2"/>
      <path d="M12 2a10 10 0 0110 10" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}
