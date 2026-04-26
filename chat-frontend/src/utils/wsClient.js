import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws'

class WsClient {
  constructor() {
    this.client      = null
    this.connected   = false
    this.handlers    = {}
    this.pending     = []
    this._convSubs   = {}
  }

  connect(token, handlers = {}) {
    this.handlers = handlers
    this.client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders:   { Authorization: `Bearer ${token}` },
      reconnectDelay:   5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        this.connected = true
        this._coreSubscriptions()
        this._flush()
        handlers.onConnect?.()
      },
      onDisconnect: () => {
        this.connected = false
        handlers.onDisconnect?.()
      },
      onStompError: (f) => handlers.onError?.(f.headers['message']),
    })
    this.client.activate()
  }

  _coreSubscriptions() {
    this.client.subscribe('/user/queue/messages', (f) => {
      const msg = JSON.parse(f.body)
      this.handlers.onMessage?.(msg)
      this._pub('/app/chat.delivered', { messageId: msg.id, conversationId: msg.conversationId })
    })
    this.client.subscribe('/user/queue/ack',       (f) => this.handlers.onAck?.(JSON.parse(f.body)))
    this.client.subscribe('/user/queue/delivered', (f) => this.handlers.onDelivered?.(JSON.parse(f.body)))
  }

  subscribeToConversation(conversationId) {
    if (!this.connected || this._convSubs[conversationId]) return
    this._convSubs[conversationId] = {
      receipt: this.client.subscribe(`/topic/conversation/${conversationId}/receipt`, (f) => this.handlers.onReceipt?.(JSON.parse(f.body))),
      typing:  this.client.subscribe(`/topic/conversation/${conversationId}/typing`,  (f) => this.handlers.onTyping?.(JSON.parse(f.body))),
    }
  }

  unsubscribeFromConversation(conversationId) {
    const s = this._convSubs[conversationId]
    if (s) { s.receipt?.unsubscribe(); s.typing?.unsubscribe(); delete this._convSubs[conversationId] }
  }

  subscribeToPresence(userId) {
    if (!this.connected) return
    this.client.subscribe(`/topic/presence/${userId}`, (f) => this.handlers.onPresence?.(JSON.parse(f.body)))
  }

  sendMessage(payload) {
    if (!this.connected) { this.pending.push(payload); return }
    this._pub('/app/chat.send', payload)
  }

  sendTyping(conversationId, receiverId, isTyping) {
    if (!this.connected) return
    this._pub('/app/chat.typing', { conversationId, receiverId, typing: isTyping })
  }

  markRead(conversationId, lastReadMessageId) {
    if (!this.connected) return
    this._pub('/app/chat.read', { conversationId, lastReadMessageId })
  }

  _pub(dest, body) {
    this.client.publish({ destination: dest, body: JSON.stringify(body) })
  }

  _flush() {
    while (this.pending.length) this.sendMessage(this.pending.shift())
  }

  disconnect() {
    this.client?.deactivate()
    this.connected = false
    this._convSubs = {}
  }
}

export default new WsClient()
