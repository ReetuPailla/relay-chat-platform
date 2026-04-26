/**
 * Avatar.jsx — Deterministic color initial avatar
 * Used in Sidebar, ContactItem, ChatWindow header
 */
const COLORS = ['#6c63ff', '#22c55e', '#f59e0b', '#ec4899', '#14b8a6', '#3b82f6', '#ef4444']

export default function Avatar({ name, size = 10, className = '' }) {
  const initials = name
    ? name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'
  const color = COLORS[(name?.charCodeAt(0) || 0) % COLORS.length]
  const px    = size * 4

  return (
    <div
      className={`rounded-full flex items-center justify-center font-medium text-white shrink-0 ${className}`}
      style={{
        width:       px,
        height:      px,
        background:  color,
        fontSize:    Math.max(10, px * 0.36) + 'px',
        lineHeight:  1,
      }}
    >
      {initials}
    </div>
  )
}
