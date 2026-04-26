/**
 * MediaGallery.jsx
 *
 * Slide-in panel showing all media and files shared in a conversation.
 * Opens from a "📎" button in the ChatHeader.
 *
 * Groups files into two tabs: Media (images/video) and Files (docs, audio, other).
 */
import { useEffect, useState } from 'react'
import { fileApi } from '@/api/fileApi'
import ImageLightbox from './ImageLightbox'

export default function MediaGallery({ conversationId, onClose }) {
  const [attachments, setAttachments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [tab, setTab]                 = useState('media')  // 'media' | 'files'
  const [lightbox, setLightbox]       = useState(null)     // { src, filename }

  useEffect(() => {
    fileApi.listByConversation(conversationId)
      .then(({ data }) => setAttachments(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [conversationId])

  const media = attachments.filter((a) => ['IMAGE', 'VIDEO'].includes(a.category))
  const files = attachments.filter((a) => !['IMAGE', 'VIDEO'].includes(a.category))

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.4)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col w-72"
        style={{
          background: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4"
             style={{ borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-display font-semibold text-sm">Shared media</h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-xs transition-colors"
            style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex px-4 pt-3 gap-1">
          {['media', 'files'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                background: tab === t ? 'var(--accent-dim)' : 'transparent',
                color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              {t} ({t === 'media' ? media.length : files.length})
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && (
            <div className="flex justify-center py-8">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Loading…</span>
            </div>
          )}

          {!loading && tab === 'media' && (
            media.length === 0 ? (
              <EmptyState icon="🖼" label="No images or videos yet" />
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {media.map((att) => (
                  <MediaThumb
                    key={att.id}
                    attachment={att}
                    onClick={() => att.category === 'IMAGE' && setLightbox({ src: fileApi.url(att.id), filename: att.originalFilename })}
                  />
                ))}
              </div>
            )
          )}

          {!loading && tab === 'files' && (
            files.length === 0 ? (
              <EmptyState icon="📄" label="No files shared yet" />
            ) : (
              <div className="space-y-2">
                {files.map((att) => (
                  <FileRow key={att.id} attachment={att} />
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          filename={lightbox.filename}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  )
}

// ── Sub-components ────────────────────────────────────────

function MediaThumb({ attachment, onClick }) {
  const isVideo = attachment.category === 'VIDEO'
  return (
    <div
      className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
      style={{ background: 'var(--bg-elevated)' }}
      onClick={onClick}
    >
      {isVideo ? (
        <video
          src={fileApi.url(attachment.id)}
          className="w-full h-full object-cover"
          muted
          preload="metadata"
        />
      ) : (
        <img
          src={fileApi.url(attachment.id)}
          alt={attachment.originalFilename}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          loading="lazy"
        />
      )}
      {isVideo && (
        <div className="absolute inset-0 flex items-center justify-center"
             style={{ background: 'rgba(0,0,0,0.3)' }}>
          <span className="text-white text-lg">▶</span>
        </div>
      )}
    </div>
  )
}

function FileRow({ attachment }) {
  const iconMap = {
    PDF:   { bg: 'rgba(239,68,68,0.15)',  color: '#ef4444',  label: 'PDF' },
    AUDIO: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b',  label: 'AUD' },
    OTHER: { bg: 'rgba(108,99,255,0.15)', color: 'var(--accent)', label: 'FILE' },
  }
  const icon = iconMap[attachment.category] || iconMap.OTHER

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
         style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
           style={{ background: icon.bg, color: icon.color }}>
        {icon.label}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
          {attachment.originalFilename}
        </p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          {attachment.sizeHuman}
        </p>
      </div>
      <a
        href={fileApi.downloadUrl(attachment.id)}
        download={attachment.originalFilename}
        className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg transition-opacity hover:opacity-70"
        style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}
        title="Download"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
        </svg>
      </a>
    </div>
  )
}

function EmptyState({ icon, label }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10">
      <span className="text-3xl">{icon}</span>
      <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>{label}</p>
    </div>
  )
}
