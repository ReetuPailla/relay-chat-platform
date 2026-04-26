/**
 * ChatWindow.jsx
 *
 * Full chat window with:
 *   - Message list with date dividers
 *   - File/image messages rendered by MessageBubble → FileMessageBubble
 *   - FileUploadButton (paperclip) in the input bar
 *   - Typing indicator
 *   - Read receipts via wsClient.markRead()
 *   - Media gallery panel (📎 in header)
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { useChatStore }     from '@/store/chatStore'
import { useAuthStore }     from '@/store/authStore'
import { usePresenceStore } from '@/store/presenceStore'
import wsClient             from '@/utils/wsClient'
import MessageBubble        from './MessageBubble'
import TypingIndicator      from './TypingIndicator'
import FileUploadButton     from './FileUploadButton'
import MediaGallery         from './MediaGallery'
import { formatDistanceToNow, format } from 'date-fns'

export default function ChatWindow({ conversationId, contact }) {
  const user       = useAuthStore((s) => s.user)
  const messages   = useChatStore((s) => s.messages[conversationId] || [])
  const loading    = useChatStore((s) => s.loading[conversationId])
  const hasMore    = useChatStore((s) => s.hasMore[conversationId])
  const isTyping   = useChatStore((s) => s.isAnyoneTyping(conversationId, user?.userId))
  const presence   = usePresenceStore((s) => s.presence[contact.id])

  const { loadHistory, sendMessage } = useChatStore()

  const [input, setInput]         = useState('')
  const [typingActive, setTypingActive] = useState(false)
  const [showGallery, setShowGallery]   = useState(false)
  const [page, setPage]           = useState(0)

  const bottomRef   = useRef(null)
const typingTimer = useRef(null)
const listRef     = useRef(null)
const inputRef    = useRef(null)

  // ── Lifecycle ─────────────────────────────────────────────

  useEffect(() => {
    setPage(0)
    loadHistory(conversationId, 0)
    wsClient.subscribeToConversation(conversationId)
    return () => wsClient.unsubscribeFromConversation(conversationId)
  }, [conversationId])
  
  useEffect(() => {
    inputRef.current?.focus()
  }, [conversationId])
  // Scroll to bottom when messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    // Mark last message read if it's from the other person
    const last = messages[messages.length - 1]
    if (last?.id && last.senderId !== user?.userId) {
      wsClient.markRead(conversationId, last.id)
    }
  }, [messages.length])

  // ── Typing ────────────────────────────────────────────────

  const handleInput = (e) => {
    setInput(e.target.value)
    if (!typingActive) {
      setTypingActive(true)
      wsClient.sendTyping(conversationId, contact.id, true)
    }
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      setTypingActive(false)
      wsClient.sendTyping(conversationId, contact.id, false)
    }, 2000)
  }

  // ── Send text ─────────────────────────────────────────────

  const handleSend = () => {
    const text = input.trim()
    if (!text) return
    sendMessage(conversationId, contact.id, text, 'TEXT')
    setInput('')
    clearTimeout(typingTimer.current)
    wsClient.sendTyping(conversationId, contact.id, false)
    setTypingActive(false)
  }

  // ── Load more (older messages) ────────────────────────────

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    // Preserve scroll position after prepend
    const list = listRef.current
    const prevHeight = list?.scrollHeight || 0
    loadHistory(conversationId, nextPage).then(() => {
      if (list) list.scrollTop = list.scrollHeight - prevHeight
    })
  }

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ─────────────────────────────────────────── */}
      <header
        className="flex items-center gap-3 px-5 py-3.5 shrink-0"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)' }}
      >
        <ContactAvatar name={contact.displayName} />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{contact.displayName}</p>
          <p className="text-xs" style={{ color: presence?.isOnline ? 'var(--online)' : 'var(--text-muted)' }}>
            {presence?.isOnline
              ? 'Online'
              : presence?.lastSeen
              ? `Last seen ${formatDistanceToNow(new Date(presence.lastSeen), { addSuffix: true })}`
              : 'Offline'}
          </p>
        </div>
        {/* Media gallery toggle */}
        <button
          onClick={() => setShowGallery(true)}
          className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
          title="Shared media & files"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
               stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <path d="M8 21h8M12 17v4"/>
          </svg>
        </button>
      </header>

      {/* ── Message list ───────────────────────────────────── */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-0.5"
        style={{ scrollBehavior: 'smooth' }}
      >
        {/* Load more button */}
        {hasMore && (
          <div className="flex justify-center pb-3">
            <button
              onClick={loadMore}
              className="text-xs px-4 py-1.5 rounded-full transition-colors"
              style={{
                background: 'var(--bg-elevated)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
            >
              Load earlier messages
            </button>
          </div>
        )}

        {/* Initial load spinner */}
        {loading && messages.length === 0 && (
          <div className="flex justify-center py-12">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Loading…</span>
          </div>
        )}

        {/* Empty state */}
        {!loading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <ContactAvatar name={contact.displayName} size={14} />
            <p className="text-sm font-medium mt-2">{contact.displayName}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Start the conversation
            </p>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => {
          const isMine  = msg._mine || (msg.senderId && msg.senderId === user?.userId)
          const prevMsg = messages[i - 1]
          const showDate = !prevMsg ||
            new Date(msg.timestamp).toDateString() !== new Date(prevMsg.timestamp).toDateString()

          // Group consecutive messages from the same sender (no gap within 60s)
          const isGrouped = prevMsg &&
            prevMsg.senderId === msg.senderId &&
            !showDate &&
            (new Date(msg.timestamp) - new Date(prevMsg.timestamp)) < 60_000

          return (
            <div key={msg.id || msg.clientTempId}>
              {showDate && <DateDivider date={msg.timestamp} />}
              <div className={isGrouped ? 'mt-0.5' : 'mt-2'}>
                <MessageBubble message={msg} isMine={isMine} />
              </div>
            </div>
          )
        })}

        {/* Typing indicator */}
        {isTyping && <TypingIndicator name={contact.displayName} />}

        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ──────────────────────────────────────── */}
      <div
        className="px-3 py-3 flex items-end gap-2 shrink-0"
        style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-surface)' }}
      >
        {/* File upload */}
        <FileUploadButton
          conversationId={conversationId}
          receiverId={contact.id}
          disabled={false}
        />

        {/* Text input */}
        <textarea
  ref={inputRef}
  autoFocus
  rows={1}
  className="flex-1 resize-none rounded-2xl px-4 py-2.5 text-sm outline-none leading-relaxed"
  style={{
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    maxHeight: '100px',
    lineHeight: '1.6',
  }}
  placeholder={`Message ${contact.displayName}…`}
  value={input}
  onChange={handleInput}
  onBlur={() => {
    setTimeout(() => inputRef.current?.focus(), 0)
  }}
  onKeyDown={(e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }}
/>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-150 active:scale-95 disabled:opacity-25"
          style={{ background: 'var(--accent)' }}
          title="Send (Enter)"
        >
          <SendIcon />
        </button>
      </div>

      {/* ── Media gallery panel ────────────────────────────── */}
      {showGallery && (
        <MediaGallery
          conversationId={conversationId}
          onClose={() => setShowGallery(false)}
        />
      )}
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────

function DateDivider({ date }) {
  const label = (() => {
    const d = new Date(date)
    const today = new Date()
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)
    if (d.toDateString() === today.toDateString())     return 'Today'
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
    return format(d, 'EEEE, MMMM d')
  })()

  return (
    <div className="flex items-center gap-3 py-3 my-1">
      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
      <span className="text-xs px-2 rounded-full"
            style={{ color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>
        {label}
      </span>
      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
    </div>
  )
}

function ContactAvatar({ name, size = 10 }) {
  const initials = name ? name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : '?'
  const colors   = ['#6c63ff', '#22c55e', '#f59e0b', '#ec4899', '#14b8a6']
  const color    = colors[(name?.charCodeAt(0) || 0) % colors.length]
  const px       = size * 4
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-medium shrink-0"
      style={{ width: px, height: px, background: color, fontSize: `${px * 0.36}px` }}
    >
      {initials}
    </div>
  )
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
         stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/>
      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  )
}
