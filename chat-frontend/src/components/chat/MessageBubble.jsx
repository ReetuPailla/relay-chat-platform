import { format } from 'date-fns'
import FileMessageBubble from './FileMessageBubble'

const STATUS_ICON = {
  SENDING:   { symbol: '○',  color: 'rgba(255,255,255,0.35)' },
  SENT:      { symbol: '✓',  color: 'rgba(255,255,255,0.5)'  },
  DELIVERED: { symbol: '✓✓', color: 'rgba(255,255,255,0.5)'  },
  READ:      { symbol: '✓✓', color: '#a78bfa'                },
}

const STATUS_ICON_DARK = {
  SENDING:   { symbol: '○',  color: 'var(--text-muted)'   },
  SENT:      { symbol: '✓',  color: 'var(--text-muted)'   },
  DELIVERED: { symbol: '✓✓', color: 'var(--text-secondary)' },
  READ:      { symbol: '✓✓', color: 'var(--accent)'       },
}

const isFileMessage = (type) => ['IMAGE', 'FILE', 'VIDEO', 'AUDIO'].includes(type)

export default function MessageBubble({ message, isMine }) {
  const s    = (isMine ? STATUS_ICON : STATUS_ICON_DARK)[message.status] || STATUS_ICON.SENT
  const time = message.timestamp
    ? format(new Date(message.timestamp), 'HH:mm')
    : ''

  const isFile = isFileMessage(message.type)

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-0.5`}>
      <div
        className="max-w-xs lg:max-w-sm"
        style={isFile ? {} : {
          padding: '10px 14px',
          borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          background: isMine ? 'var(--accent)' : 'var(--bg-elevated)',
          color: isMine ? '#fff' : 'var(--text-primary)',
          border: isMine ? 'none' : '1px solid var(--border)',
          fontSize: '14px',
          lineHeight: '1.5',
        }}
      >
        {/* Text content */}
        {message.type === 'TEXT' && (
          <p style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
            {message.content}
          </p>
        )}

        {/* File / image content */}
        {isFile && <FileMessageBubble message={message} isMine={isMine} />}

        {/* Timestamp + status */}
        <div
          className="flex items-center justify-end gap-1 mt-1"
          style={{
            fontSize: '11px',
            opacity: 0.65,
            paddingTop: isFile ? '4px' : 0,
            paddingRight: isFile ? '4px' : 0,
          }}
        >
          <span style={{ color: isMine ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)' }}>
            {time}
          </span>
          {isMine && (
            <span className="font-mono" style={{ color: s.color, letterSpacing: '0.5px' }}>
              {s.symbol}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
