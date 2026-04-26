import { useState, useEffect } from 'react'
import { fileApi } from '@/api/fileApi'

/**
 * Fetches a file with JWT auth and returns a temporary blob URL.
 * Revokes the blob URL automatically on unmount to prevent memory leaks.
 */
export function useBlobUrl(attachmentId) {
  const [src, setSrc]         = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(false)

  useEffect(() => {
    if (!attachmentId) { setLoading(false); return }
    let blobUrl = null
    setLoading(true)
    setError(false)
    setSrc(null)

    fileApi.blobUrl(attachmentId)
      .then((url) => { blobUrl = url; setSrc(url) })
      .catch(() => setError(true))
      .finally(() => setLoading(false))

    return () => { if (blobUrl) URL.revokeObjectURL(blobUrl) }
  }, [attachmentId])

  return { src, loading, error }
}
