/**
 * useWebSocket.js
 *
 * Connects to the WebSocket on mount, disconnects on unmount.
 * Exposes the wsClient singleton for components to call directly.
 *
 * Usage:
 *   const { connected } = useWebSocket()
 *   // then call wsClient.sendMessage(...) anywhere
 */

import { useEffect, useState, useCallback } from 'react'
import wsClient from '@/utils/wsClient'
import { useChatStore }    from '@/store/chatStore'
import { usePresenceStore } from '@/store/presenceStore'
import { useAuthStore }    from '@/store/authStore'

export function useWebSocket() {
  const [connected, setConnected] = useState(false)
  const token = useAuthStore((s) => s.token)

  const addMessage       = useChatStore((s) => s.addMessage)
  const confirmAck       = useChatStore((s) => s.confirmAck)
  const updateDelivered  = useChatStore((s) => s.updateDelivered)
  const updateReadStatus = useChatStore((s) => s.updateReadStatus)
  const setTyping        = useChatStore((s) => s.setTyping)
  const updatePresence   = usePresenceStore((s) => s.update)

  const handlers = {
    onConnect:    () => setConnected(true),
    onDisconnect: () => setConnected(false),
    onError:      (msg) => console.error('[WS]', msg),

    // Incoming message from another user
    onMessage: (msg) => {
      addMessage(msg.conversationId, msg)
    },

    // Server confirmed our sent message — swap clientTempId → serverId in store
    onAck: ({ clientTempId, serverId, status, conversationId }) => {
      confirmAck(conversationId, clientTempId, serverId, status)
    },

    // Recipient got our message (DELIVERED)
    onDelivered: ({ serverId, conversationId }) => {
      updateDelivered(conversationId, serverId)
    },

    // Someone read our messages
    onReceipt: ({ conversationId, readByUserId, lastReadMessageId }) => {
      updateReadStatus(conversationId, lastReadMessageId)
    },

    // Typing indicator from the other user
    onTyping: ({ userId, conversationId, typing }) => {
      setTyping(conversationId, userId, typing)
    },

    // Presence change for a contact
    onPresence: ({ userId, isOnline, lastSeen }) => {
      updatePresence(userId, { isOnline, lastSeen })
    },
  }

  useEffect(() => {
    if (!token) return
    wsClient.connect(token, handlers)
    return () => wsClient.disconnect()
  }, [token])

  return { connected }
}
