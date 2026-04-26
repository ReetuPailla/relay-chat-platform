export default function TypingIndicator({ name }) {
  return (
    <div className="flex items-center gap-2 px-1 py-1 animate-fade-up">
      <div
        className="flex items-center gap-1 px-3.5 py-2.5 rounded-2xl rounded-bl-sm"
        style={{
          background: 'var(--bg-elevated)',
          border:     '1px solid var(--border)',
          display:    'inline-flex',
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="block w-1.5 h-1.5 rounded-full animate-bounce-dot"
            style={{
              background:      'var(--text-muted)',
              animationDelay:  `${i * 160}ms`,
            }}
          />
        ))}
      </div>
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {name} is typing
      </span>
    </div>
  )
}
