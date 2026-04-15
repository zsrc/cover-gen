import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Swatch({ hex }) {
  const [copied, setCopied] = useState(false)

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(hex)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard not available
    }
  }

  return (
    <button
      onClick={handleClick}
      title={copied ? 'Copied!' : hex}
      aria-label={`Copy colour ${hex}`}
      className="group relative size-10 rounded-md border border-white/10 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ backgroundColor: hex }}
    >
      {copied && (
        <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-popover px-1.5 py-0.5 text-[10px] text-popover-foreground shadow whitespace-nowrap pointer-events-none">
          Copied
        </span>
      )}
    </button>
  )
}

export default function MoodCard({ concept }) {
  if (!concept) return null
  const { mood, style, palette = [] } = concept

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Mood &amp; Aesthetic
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {/* Style badge */}
        {style && (
          <Badge
            variant="secondary"
            className="self-start text-xs px-3 py-1 rounded-full"
          >
            {style}
          </Badge>
        )}

        {/* Mood description */}
        {mood && (
          <p className="text-sm text-foreground/80 leading-relaxed">{mood}</p>
        )}

        {/* Colour palette */}
        {palette.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">Palette — click to copy</p>
            <div className="flex gap-2">
              {palette.map((hex) => (
                <Swatch key={hex} hex={hex} />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
