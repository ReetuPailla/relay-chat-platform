import { useEffect } from 'react'
import { useWebSocket }     from '@/hooks/useWebSocket'
import { useAuthStore }     from '@/store/authStore'
import { useContactStore }  from '@/store/contactStore'
import { useChatStore }     from '@/store/chatStore'
import wsClient             from '@/utils/wsClient'
import Sidebar              from '@/components/sidebar/Sidebar'
import ChatWindow           from '@/components/chat/ChatWindow'

export default function ChatPage() {
  // Connects WebSocket on mount, wires all handlers to stores
  useWebSocket()

  const { contacts, fetchContacts } = useContactStore()
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const conversations        = useChatStore((s) => s.conversations)
  const loadConversations    = useChatStore((s) => s.loadConversations)

  // Load contacts and conversations on mount
  useEffect(() => {
    fetchContacts()
    loadConversations()
  }, [])

  // Subscribe to presence for each contact once contacts are loaded
  useEffect(() => {
    if (!contacts.length) return
    // Small delay to let WS connect first
    const timer = setTimeout(() => {
      contacts.forEach((c) => wsClient.subscribeToPresence(c.id))
    }, 800)
    return () => clearTimeout(timer)
  }, [contacts])

  // Find the active conversation and the contact in it
  const activeConv = conversations.find((c) => c.id === activeConversationId)
  const myId       = useAuthStore.getState().user?.userId
  const contactId  = activeConv?.participantIds?.find((id) => id !== myId)
  const contact    = contacts.find((c) => c.id === contactId)

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-base)' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        {activeConversationId && contact
          ? <ChatWindow conversationId={activeConversationId} contact={contact} />
          : <EmptyState />}
      </main>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3"
         style={{ color: 'var(--text-muted)' }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl"
           style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
        ✦
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
        Select a conversation
      </p>
      <p className="text-xs">Pick a contact from the sidebar to start chatting</p>
    </div>
  )
}
