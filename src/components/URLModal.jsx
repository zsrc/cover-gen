import { useState, useEffect } from 'react'
import { extractPlaylistId } from '@/lib/spotify'

export default function URLModal({ onClose, onSubmit }) {
  const [value, setValue] = useState('')
  const [error, setError]  = useState('')

  // Close on Escape
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleSubmit(e) {
    e.preventDefault()
    if (!extractPlaylistId(value.trim())) {
      setError("That doesn't look like a valid Spotify playlist URL.")
      return
    }
    onSubmit(value.trim())
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.80)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#111111',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16,
          padding: '36px 32px',
          width: '100%',
          maxWidth: 460,
          margin: '0 20px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: 8, letterSpacing: '-0.01em' }}>
          Paste your playlist link
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.45)', marginBottom: 24, lineHeight: 1.5 }}>
          Open Spotify → right-click your playlist → Share → Copy link to playlist
        </p>

        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            type="text"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError('') }}
            placeholder="https://open.spotify.com/playlist/…"
            style={{
              width: '100%',
              background: '#1c1c1c',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.12)'}`,
              borderRadius: 8,
              padding: '12px 14px',
              fontSize: '0.9rem',
              color: '#fff',
              outline: 'none',
              boxSizing: 'border-box',
              marginBottom: error ? 8 : 20,
              transition: 'border-color 0.15s',
            }}
          />
          {error && (
            <p style={{ fontSize: '0.8rem', color: '#f87171', marginBottom: 16 }}>{error}</p>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 8,
                padding: '12px',
                fontSize: '0.9rem',
                color: 'rgba(255,255,255,0.55)',
                cursor: 'pointer',
                transition: 'border-color 0.15s',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                flex: 2,
                background: '#ffffff',
                border: 'none',
                borderRadius: 8,
                padding: '12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: '#000000',
                cursor: 'pointer',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Generate Cover
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
