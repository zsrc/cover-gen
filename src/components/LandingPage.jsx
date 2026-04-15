import { useState } from 'react'
import URLModal from './URLModal'

// ─── Vinyl data ───────────────────────────────────────────────────────────────
// Each entry: position (CSS), size in px, rotation in deg, float delay, label gradient colours

const VINYLS = [
  {
    id: 1,
    pos:    { top: '4%',    left: '2%'   },
    size:   158,
    rot:    -18,
    delay:  0,
    colors: ['#b91c1c', '#ef4444'],   // red
  },
  {
    id: 2,
    pos:    { top: '2%',    left: '34%'  },
    size:   112,
    rot:    22,
    delay:  1.2,
    colors: ['#1d4ed8', '#60a5fa'],   // blue
  },
  {
    id: 3,
    pos:    { top: '3%',    right: '5%'  },
    size:   132,
    rot:    -10,
    delay:  0.6,
    colors: ['#c2410c', '#fb923c'],   // orange
  },
  {
    id: 4,
    pos:    { top: '40%',   left: '1%'   },
    size:   128,
    rot:    14,
    delay:  1.8,
    colors: ['#7e22ce', '#c084fc'],   // purple
  },
  {
    id: 5,
    pos:    { top: '28%',   right: '2%'  },
    size:   148,
    rot:    -24,
    delay:  0.9,
    colors: ['#0f766e', '#34d399'],   // teal
  },
  {
    id: 6,
    pos:    { bottom: '5%', left: '6%'   },
    size:   152,
    rot:    20,
    delay:  0.3,
    colors: ['#be185d', '#f472b6'],   // pink
  },
  {
    id: 7,
    pos:    { bottom: '6%', left: '44%'  },
    size:   116,
    rot:    -14,
    delay:  1.5,
    colors: ['#a16207', '#facc15'],   // yellow
  },
  {
    id: 8,
    pos:    { bottom: '3%', right: '4%'  },
    size:   142,
    rot:    8,
    delay:  2.1,
    colors: ['#1e3a5f', '#3b82f6'],   // deep navy
  },
]

// ─── SVG vinyl disc ───────────────────────────────────────────────────────────

function VinylDisc({ size, colors, rot }) {
  const cx      = size / 2
  const r       = size / 2
  const labelR  = r * 0.36
  const holeR   = r * 0.055
  const gradId  = `vg-${size}-${colors[0].replace('#', '')}`

  // Groove rings between label edge and outer edge
  const grooveStart = labelR + r * 0.04
  const grooveEnd   = r * 0.96
  const grooveCount = 16
  const step        = (grooveEnd - grooveStart) / grooveCount

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        display: 'block',
        transform: `rotate(${rot}deg)`,
        filter: 'drop-shadow(0 10px 28px rgba(0,0,0,0.75))',
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
      </defs>

      {/* Vinyl body */}
      <circle cx={cx} cy={cx} r={r} fill="#0c0c0c" />

      {/* Groove rings */}
      {Array.from({ length: grooveCount }, (_, i) => (
        <circle
          key={i}
          cx={cx} cy={cx}
          r={grooveStart + i * step}
          fill="none"
          stroke={i % 2 === 0 ? '#1c1c1c' : '#131313'}
          strokeWidth={step * 0.55}
        />
      ))}

      {/* Coloured label */}
      <circle cx={cx} cy={cx} r={labelR} fill={`url(#${gradId})`} />

      {/* Subtle label text lines */}
      <line
        x1={cx - labelR * 0.52} y1={cx - labelR * 0.1}
        x2={cx + labelR * 0.52} y2={cx - labelR * 0.1}
        stroke="rgba(255,255,255,0.22)" strokeWidth="1"
      />
      <line
        x1={cx - labelR * 0.45} y1={cx + labelR * 0.18}
        x2={cx + labelR * 0.45} y2={cx + labelR * 0.18}
        stroke="rgba(255,255,255,0.14)" strokeWidth="0.8"
      />

      {/* Center hole */}
      <circle cx={cx} cy={cx} r={holeR} fill="#060606" />
    </svg>
  )
}

// ─── Landing page ─────────────────────────────────────────────────────────────

export default function LandingPage({ onSubmit }) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        overflow: 'hidden',
        background: '#080808',
      }}
    >
      {/* Floating vinyls */}
      {VINYLS.map((v) => (
        <div
          key={v.id}
          className="vinyl-float"
          style={{
            position: 'absolute',
            animationDelay: `${v.delay}s`,
            zIndex: 1,
            ...v.pos,
          }}
        >
          <VinylDisc size={v.size} colors={v.colors} rot={v.rot} />
        </div>
      ))}

      {/* Subtle radial gradient behind hero text */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(255,255,255,0.04) 0%, transparent 70%)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* Hero */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          zIndex: 10,
          width: '100%',
          maxWidth: 540,
          padding: '0 24px',
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(2.2rem, 5.5vw, 3.8rem)',
            fontWeight: 700,
            color: '#ffffff',
            lineHeight: 1.1,
            marginBottom: 18,
            letterSpacing: '-0.025em',
          }}
        >
          Spotify Playlist<br />Covers
        </h1>
        <p
          style={{
            fontSize: '1rem',
            color: 'rgba(255,255,255,0.50)',
            marginBottom: 40,
            lineHeight: 1.6,
          }}
        >
          Every playlist is a chapter.<br />Yours deserves its cover.
        </p>
        <button
          onClick={() => setModalOpen(true)}
          style={{
            background: '#ffffff',
            color: '#000000',
            border: 'none',
            borderRadius: 999,
            padding: '15px 44px',
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: 'pointer',
            letterSpacing: '0.01em',
            transition: 'opacity 0.15s, transform 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity  = '0.88'
            e.currentTarget.style.transform = 'scale(1.03)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity  = '1'
            e.currentTarget.style.transform = 'scale(1)'
          }}
        >
          Make a Cover
        </button>
      </div>

      {/* Modal */}
      {modalOpen && (
        <URLModal
          onClose={() => setModalOpen(false)}
          onSubmit={(url) => {
            setModalOpen(false)
            onSubmit(url)
          }}
        />
      )}
    </div>
  )
}
