/**
 * UploadProgressBar.jsx
 * Shown as a floating card above the file button while upload is in progress.
 */
export default function UploadProgressBar({ progress, filename }) {
  return (
    <div
      className="rounded-xl px-3 py-2.5 text-xs shadow-lg"
      style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        minWidth: '160px',
      }}
    >
      {filename && (
        <p className="truncate mb-1.5 max-w-[140px]" style={{ color: 'var(--text-secondary)' }}>
          {filename}
        </p>
      )}
      <div className="flex items-center gap-2">
        {/* Track */}
        <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{ width: `${progress}%`, background: 'var(--accent)' }}
          />
        </div>
        <span style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
          {progress}%
        </span>
      </div>
    </div>
  )
}
