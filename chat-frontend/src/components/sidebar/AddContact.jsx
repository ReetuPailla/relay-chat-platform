import { useState, useRef, useEffect } from 'react'
import { userApi }         from '@/api/index'
import { useContactStore } from '@/store/contactStore'
import { useChatStore }    from '@/store/chatStore'
import Avatar              from '@/components/shared/Avatar'

export default function AddContact({ onClose }) {
  const [query, setQuery]     = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [added, setAdded]     = useState(new Set())
  const timerRef = useRef(null)

  const { addContact, fetchContacts } = useContactStore()
  const loadConversations = useChatStore((s) => s.loadConversations)

  // Auto-search with 300ms debounce
  useEffect(() => {
    if (query.length < 2) { setResults([]); return }
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const { data } = await userApi.search(query)
        setResults(data)
      } catch (_) {}
      setLoading(false)
    }, 300)
    return () => clearTimeout(timerRef.current)
  }, [query])

  const handleAdd = async (contactId) => {
    try {
      await addContact(contactId)
      setAdded((s) => new Set([...s, contactId]))
      await fetchContacts()
      await loadConversations()
    } catch (err) {
      console.error('addContact error', err)
    }
  }

  return (
    /* Backdrop — clicking outside closes */
    <div
      className="absolute inset-0 z-20 flex flex-col justify-end"
      style={{ background: 'rgba(0,0,0,0.55)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="rounded-t-2xl p-5 space-y-4"
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm">Add contact</h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-xs"
            style={{ color: 'var(--text-muted)', background: 'var(--bg-surface)' }}
          >
            ✕
          </button>
        </div>

        {/* Search input */}
        <input
          className="input-base"
          placeholder="Search by username or name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />

        {/* Results */}
        <div className="space-y-2 max-h-52 overflow-y-auto">
          {loading && (
            <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>
              Searching…
            </p>
          )}

          {!loading && query.length >= 2 && results.length === 0 && (
            <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>
              No users found
            </p>
          )}

          {results.map((u) => {
            const isAdded = added.has(u.id)
            return (
              <div
                key={u.id}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl"
                style={{ background: 'var(--bg-surface)' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={u.displayName} size={8} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{u.displayName}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      @{u.username}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => !isAdded && handleAdd(u.id)}
                  disabled={isAdded}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium shrink-0 ml-2 transition-all"
                  style={{
                    background: isAdded ? 'var(--bg-hover)' : 'var(--accent)',
                    color:      isAdded ? 'var(--text-muted)' : 'white',
                  }}
                >
                  {isAdded ? '✓ Added' : 'Add'}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
