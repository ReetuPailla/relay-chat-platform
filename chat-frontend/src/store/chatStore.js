import { create } from 'zustand'
import { v4 as uuid } from 'uuid'
import api from '@/api/axiosClient'
import wsClient from '@/utils/wsClient'

export const useChatStore = create((set, get) => ({
  messages: {},
  typing: {},
  loading: {},
  hasMore: {},
  activeConversationId: null,
  conversations: [],

  setActiveConversation: (id) => set({ activeConversationId: id }),

  loadConversations: async () => {
    try {
      const { data } = await api.get('/api/conversations')
      set({ conversations: data })
    } catch (e) { console.error('loadConversations', e) }
  },

  loadHistory: async (conversationId, page = 0) => {
    set((s) => ({ loading: { ...s.loading, [conversationId]: true } }))
    try {
      const { data } = await api.get(
        `/api/conversations/${conversationId}/messages`,
        { params: { page, size: 30 } }
      )
      const incoming = [...data.content].reverse()
      set((s) => {
        const existing = s.messages[conversationId] || []
        return {
          messages: { ...s.messages, [conversationId]: page === 0 ? incoming : [...incoming, ...existing] },
          hasMore:  { ...s.hasMore,  [conversationId]: !data.last },
          loading:  { ...s.loading,  [conversationId]: false },
        }
      })
    } catch (e) {
      console.error('loadHistory', e)
      set((s) => ({ loading: { ...s.loading, [conversationId]: false } }))
    }
  },

  sendMessage: (conversationId, receiverId, content, type = 'TEXT', filePayload = null) => {
    const clientTempId = uuid()
    const optimistic = {
      id: null, clientTempId, conversationId, receiverId,
      type, content, status: 'SENDING',
      timestamp: new Date().toISOString(),
      _mine: true,
      ...filePayload,
    }
    set((s) => ({
      messages: { ...s.messages, [conversationId]: [...(s.messages[conversationId] || []), optimistic] },
    }))
    wsClient.sendMessage({ conversationId, receiverId, clientTempId, type, content, ...filePayload })
  },

  addMessage: (conversationId, msg) => {
    set((s) => {
      const list = s.messages[conversationId] || []
      if (list.some((m) => m.id === msg.id)) return s
      return { messages: { ...s.messages, [conversationId]: [...list, msg] } }
    })
  },

  confirmAck: (conversationId, clientTempId, serverId, status) => {
    set((s) => ({
      messages: {
        ...s.messages,
        [conversationId]: (s.messages[conversationId] || []).map((m) =>
          m.clientTempId === clientTempId ? { ...m, id: serverId, status } : m
        ),
      },
    }))
  },

  updateDelivered: (conversationId, messageId) => {
    set((s) => ({
      messages: {
        ...s.messages,
        [conversationId]: (s.messages[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, status: 'DELIVERED' } : m
        ),
      },
    }))
  },

  updateReadStatus: (conversationId, lastReadMessageId) => {
    set((s) => {
      const list = s.messages[conversationId] || []
      let found = false
      const updated = list.map((m) => {
        if (m.id === lastReadMessageId) { found = true; return { ...m, status: 'READ' } }
        return found ? { ...m, status: 'READ' } : m
      })
      return { messages: { ...s.messages, [conversationId]: updated } }
    })
  },

  setTyping: (conversationId, userId, isTyping) => {
    set((s) => ({
      typing: { ...s.typing, [conversationId]: { ...(s.typing[conversationId] || {}), [userId]: isTyping } },
    }))
    if (isTyping) {
      setTimeout(() => {
        set((s) => ({
          typing: { ...s.typing, [conversationId]: { ...(s.typing[conversationId] || {}), [userId]: false } },
        }))
      }, 3500)
    }
  },

  isAnyoneTyping: (conversationId, myId) => {
    const map = get().typing[conversationId] || {}
    return Object.entries(map).some(([uid, val]) => uid !== myId && val)
  },
}))
