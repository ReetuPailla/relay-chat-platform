import { useRef, useState } from 'react'
import { fileApi } from '@/api/fileApi'
import { useChatStore } from '@/store/chatStore'
import { useAuthStore }  from '@/store/authStore'

const ACCEPTED = 'image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,application/zip,video/mp4,audio/mpeg'

const MAX_SIZE_MB = 50

/**
 * Paperclip button that triggers a file picker, uploads the file,
 * then sends a WebSocket message with the attachment ID.
 */
export default function FileUploadButton({ conversationId, receiverId }) {
  const inputRef        = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress]   = useState(0)
  const [error, setError]         = useState('')

  const sendMessage = useChatStore((s) => s.sendMessage)
  const user        = useAuthStore((s) => s.user)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''   // reset so same file can be re-selected

    // Client-side size guard
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File too large (max ${MAX_SIZE_MB} MB)`)
      return
    }

    setUploading(true)
    setProgress(0)
    setError('')

    try {
      const { data: attachment } = await fileApi.upload(
        file, conversationId, setProgress
      )

      // Determine message type from file category
      const typeMap = {
        IMAGE: 'IMAGE',
        VIDEO: 'VIDEO',
        AUDIO: 'AUDIO',
        PDF:   'FILE',
        OTHER: 'FILE',
      }
      const msgType = typeMap[attachment.category] || 'FILE'

      // Send WebSocket message — optimistic entry shown immediately in ChatWindow
      sendMessage(conversationId, receiverId, null, msgType, {
        fileAttachmentId: attachment.id,
        originalFilename: attachment.originalFilename,
        contentType:      attachment.contentType,
        sizeBytes:        attachment.sizeBytes,
        sizeHuman:        attachment.sizeHuman,
        fileCategory:     attachment.category,
        downloadUrl:      attachment.downloadUrl,
        imageWidth:       attachment.imageWidth,
        imageHeight:      attachment.imageHeight,
      })
    } catch (err) {
      const msg = err.response?.data?.error || 'Upload failed'
      setError(msg)
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  return (
    <div className="relative flex items-center">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-150 disabled:opacity-40"
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
        title="Attach file"
      >
        {uploading ? (
          <UploadSpinner progress={progress} />
        ) : (
          <PaperclipIcon />
        )}
      </button>

      {error && (
        <div
          className="absolute bottom-12 left-0 text-xs px-3 py-2 rounded-xl whitespace-nowrap z-10"
          style={{
            background: 'rgba(239,68,68,0.12)',
            color: '#f87171',
            border: '1px solid rgba(239,68,68,0.25)',
          }}
        >
          {error}
          <button onClick={() => setError('')} className="ml-2 opacity-60 hover:opacity-100">✕</button>
        </div>
      )}
    </div>
  )
}

function PaperclipIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
         style={{ color: 'var(--text-secondary)' }}>
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
    </svg>
  )
}

function UploadSpinner({ progress }) {
  return (
    <div className="relative w-5 h-5 flex items-center justify-center">
      <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="var(--border-light)" strokeWidth="2.5"/>
        <path d="M12 2a10 10 0 0110 10" stroke="var(--accent)" strokeWidth="2.5"
              strokeLinecap="round"/>
      </svg>
      {progress > 0 && (
        <span className="absolute text-[8px] font-mono" style={{ color: 'var(--accent)' }}>
          {progress}
        </span>
      )}
    </div>
  )
}
