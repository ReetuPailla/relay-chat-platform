import { formatDistanceToNow } from 'date-fns'
import { usePresenceStore } from '@/store/presenceStore'
import { useChatStore }     from '@/store/chatStore'
import Avatar               from '@/components/shared/Avatar'

export default function ContactItem({ contact }) {
  const isOnline  = usePresenceStore((s) => s.presence[contact.id]?.isOnline)
  const activeId  = useChatStore((s) => s.activeConversationId)
  const conversations    = useChatStore((s) => s.conversations)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const loadHistory           = useChatStore((s) => s.loadHistory)

  // Find the conversation this contact belongs to
  const conv = conversations.find((c) => c.participantIds?.includes(contact.id))
  const isActive = !!conv && activeId === conv.id

  const handleClick = () => {
    if (!conv) return
    setActiveConversation(conv.id)
    loadHistory(conv.id, 0)
  }

  // Last message preview text
  const preview = conv?.lastMessage?.content || (isOnline ? 'Online' : 'Offline')
  const previewTime = conv?.lastMessage?.timestamp
    ? formatDistanceToNow(new Date(conv.lastMessage.timestamp), { addSuffix: false })
    : null

  return (
    <button
      onClick={handleClick}
      disabled={!conv}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 disabled:opacity-50"
      style={{
        background:  isActive ? 'var(--accent-dim)' : 'transparent',
        borderLeft:  `2px solid ${isActive ? 'var(--accent)' : 'transparent'}`,
      }}
    >
      {/* Avatar + presence dot */}
      <div className="relative shrink-0">
        <Avatar name={contact.displayName} size={9} />
        <span
          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2"
          style={{
            background:  isOnline ? 'var(--online)' : 'var(--bg-elevated)',
            borderColor: 'var(--bg-surface)',
          }}
        />
      </div>

      {/* Name + preview */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1">
          <p className="text-sm font-medium truncate">{contact.displayName}</p>
          {previewTime && (
            <span className="text-xs shrink-0" style={{ color: 'var(--text-muted)' }}>
              {previewTime}
            </span>
          )}
        </div>
        <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
          {preview}
        </p>
      </div>
    </button>
  )
}
