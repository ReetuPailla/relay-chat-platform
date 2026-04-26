import api from '@/api/axiosClient'

/**
 * Downloads a file through axios (JWT attached) then triggers browser Save dialog.
 * Never use plain <a href> for protected files — that bypasses the auth header.
 */
export async function downloadFile(attachmentId, filename, forceDownload = true) {
  const url = `/api/files/${attachmentId}${forceDownload ? '?download=true' : ''}`
  const response = await api.get(url, { responseType: 'blob' })
  const blob = new Blob([response.data], { type: response.headers['content-type'] })
  const objectUrl = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = objectUrl
  a.download = filename || 'download'
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()

  setTimeout(() => {
    URL.revokeObjectURL(objectUrl)
    document.body.removeChild(a)
  }, 150)
}

/**
 * Opens a file inline in a new browser tab (images, PDFs).
 */
export async function openFile(attachmentId) {
  const response = await api.get(`/api/files/${attachmentId}`, { responseType: 'blob' })
  const blob = new Blob([response.data], { type: response.headers['content-type'] })
  const objectUrl = URL.createObjectURL(blob)
  window.open(objectUrl, '_blank')
}
