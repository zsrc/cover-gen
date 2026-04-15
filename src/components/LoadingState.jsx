import { useState, useEffect } from 'react'

const MESSAGES = {
  loading_playlist: [
    'Fetching your playlist…',
    'Reaching out to Spotify…',
    'Gathering your tracks…',
    'Reading the tracklist…',
  ],
  loading_concept: [
    'Analysing the vibe…',
    'Feeling the energy…',
    'Decoding the mood…',
    'Reading between the beats…',
    'Translating music into art…',
  ],
  loading_image: [
    'Painting your cover…',
    'Mixing colours and chaos…',
    'Finding the perfect vibe…',
    'Letting the AI dream…',
    'Crafting something unique…',
    'Blending light and texture…',
    'Your cover is taking shape…',
    'Adding the final touches…',
  ],
}

function BreathingVinyl({ size = 220 }) {
  const cx      = size / 2
  const r       = size / 2
  const labelR  = r * 0.36
  const holeR   = r * 0.055

  const grooveStart = labelR + r * 0.04
  const grooveEnd   = r * 0.96
  const grooveCount = 18
  const step        = (grooveEnd - grooveStart) / grooveCount

  return (
    <div className="breathe" style={{ display: 'inline-block', lineHeight: 0 }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ filter: 'drop-shadow(0 0 40px rgba(255,255,255,0.10))' }}
      >
        <circle cx={cx} cy={cx} r={r} fill="#0e0e0e" />

        {Array.from({ length: grooveCount }, (_, i) => (
          <circle
            key={i}
            cx={cx} cy={cx}
            r={grooveStart + i * step}
            fill="none"
            stroke={i % 2 === 0 ? '#1e1e1e' : '#141414'}
            strokeWidth={step * 0.55}
          />
        ))}

        <circle cx={cx} cy={cx} r={labelR} fill="#f0f0f0" />

        <line
          x1={cx - labelR * 0.5} y1={cx - labelR * 0.12}
          x2={cx + labelR * 0.5} y2={cx - labelR * 0.12}
          stroke="rgba(0,0,0,0.2)" strokeWidth="1.2"
        />
        <line
          x1={cx - labelR * 0.42} y1={cx + labelR * 0.16}
          x2={cx + labelR * 0.42} y2={cx + labelR * 0.16}
          stroke="rgba(0,0,0,0.13)" strokeWidth="0.9"
        />

        <circle cx={cx} cy={cx} r={holeR} fill="#060606" />
      </svg>
    </div>
  )
}

export default function LoadingState({ phase, playlistData }) {
  const messages = MESSAGES[phase] ?? MESSAGES.loading_image
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    setMsgIndex(0)
    const id = setInterval(() => {
      setMsgIndex((i) => (i + 1) % messages.length)
    }, 2600)
    return () => clearInterval(id)
  }, [phase, messages.length])

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8 px-4">

      <BreathingVinyl size={300} />

      <div className="text-center" style={{ minHeight: 28 }}>
        <p
          key={msgIndex}
          className="text-base font-medium"
          style={{ animation: 'fadein 0.5s ease' }}
        >
          {messages[msgIndex]}
        </p>
      </div>

      {playlistData?.name && (
        <p className="text-sm text-muted-foreground">"{playlistData.name}"</p>
      )}

    </div>
  )
}
