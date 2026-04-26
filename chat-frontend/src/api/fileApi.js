import api from './axiosClient'
import { downloadFile, openFile } from '@/utils/fileDownload'

export const fileApi = {
  upload(file, conversationId, onProgress) {
    const form = new FormData()
    form.append('file', file)
    form.append('conversationId', conversationId)
    return api.post('/api/files/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total))
      },
    })
  },

  getMeta:            (id) => api.get(`/api/files/${id}/meta`),
  listByConversation: (id) => api.get(`/api/files/conversation/${id}`),
  delete:             (id) => api.delete(`/api/files/${id}`),

  /** Force-download via JWT-authenticated fetch (triggers Save dialog) */
  download: (id, filename) => downloadFile(id, filename, true),

  /** Open inline in new tab — images, PDFs (JWT authenticated) */
  open: (id, filename) => openFile(id, filename),

  /**
   * Returns a temporary blob URL for use in <img src> / <video src>.
   * Call URL.revokeObjectURL(url) when done (useBlobUrl hook does this automatically).
   */
  async blobUrl(id) {
    const response = await api.get(`/api/files/${id}`, { responseType: 'blob' })
    return URL.createObjectURL(
      new Blob([response.data], { type: response.headers['content-type'] })
    )
  },
}
