import { useState } from 'react'
import { useAuthStore }    from '@/store/authStore'
import { useContactStore } from '@/store/contactStore'
import Avatar              from '@/components/shared/Avatar'
import ContactItem         from './ContactItem'
import AddContact          from './AddContact'

export default function Sidebar() {
  const user      = useAuthStore((s) => s.user)
  const logout    = useAuthStore((s) => s.logout)
  const contacts  = useContactStore((s) => s.contacts)
  const [search, setSearch]     = useState('')
  const [showAdd, setShowAdd]   = useState(false)

  const filtered = contacts.filter((c) =>
    c.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    c.username?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <aside
      className="relative flex flex-col w-72 shrink-0"
      style={{
        background:  'var(--bg-surface)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* ── Top: logo + logout ─────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-5">
        <span className="font-display text-xl font-bold tracking-tight text-white">
          relay
        </span>
        <button
          onClick={logout}
          className="text-xs px-2 py-1 rounded-lg transition-colors"
          style={{ color: 'var(--text-muted)' }}
          title="Sign out"
        >
          ⏻
        </button>
      </div>

      {/* ── Current user strip ─────────────────────────────── */}
      <div className="px-5 pb-4 flex items-center gap-3">
        <Avatar name={user?.displayName} size={9} />
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{user?.displayName}</p>
          <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
            @{user?.username}
          </p>
        </div>
      </div>

      {/* ── Search ─────────────────────────────────────────── */}
      <div className="px-4 pb-3">
        <input
          className="w-full text-sm px-3 py-2 rounded-xl outline-none"
          style={{
            background: 'var(--bg-elevated)',
            border:     '1px solid var(--border)',
            color:      'var(--text-primary)',
          }}
          placeholder="Search contacts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ── Contacts header ────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-1.5">
        <span
          className="text-xs font-medium uppercase tracking-widest"
          style={{ color: 'var(--text-muted)' }}
        >
          Contacts
        </span>
        <button
          onClick={() => setShowAdd(true)}
          className="w-6 h-6 flex items-center justify-center rounded-md text-sm font-bold transition-colors"
          style={{ color: 'var(--accent)', background: 'var(--accent-dim)' }}
          title="Add contact"
        >
          +
        </button>
      </div>

      {/* ── Contact list ───────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10">
            <span className="text-2xl">
              {contacts.length === 0 ? '👥' : '🔍'}
            </span>
            <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
              {contacts.length === 0
                ? 'No contacts yet.\nClick + to add someone.'
                : 'No matches found'}
            </p>
          </div>
        ) : (
          filtered.map((contact) => (
            <ContactItem key={contact.id} contact={contact} />
          ))
        )}
      </div>

      {/* ── Add contact modal ──────────────────────────────── */}
      {showAdd && <AddContact onClose={() => setShowAdd(false)} />}
    </aside>
  )
}
