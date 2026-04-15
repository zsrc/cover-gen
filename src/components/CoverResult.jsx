import { useState } from 'react'
import { generateImage } from '@/lib/falai'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function CoverResult({ imageUrl, playlistName, concept, onNewImage }) {
  const [copying, setCopying]       = useState(false)
  const [regenerating, setRegen]    = useState(false)
  const [regenError, setRegenError] = useState('')

  // ── Download ──────────────────────────────────────────────────────────────
  // CDN URLs can't force a save dialog via <a download> due to CORS, so we
  // fetch as blob first and create a temporary object URL just for the click.
  async function handleDownload() {
    try {
      const blob    = await fetch(imageUrl).then((r) => r.blob())
      const blobUrl = URL.createObjectURL(blob)
      const a       = document.createElement('a')
      a.href        = blobUrl
      a.download    = 'cover.jpg'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(blobUrl)
    } catch {
      // fall back to opening in new tab
      window.open(imageUrl, '_blank')
    }
  }

  // ── Copy CDN URL to clipboard (actually shareable now) ───────────────────
  async function handleShare() {
    try {
      await navigator.clipboard.writeText(imageUrl)
      setCopying(true)
      setTimeout(() => setCopying(false), 2000)
    } catch {
      // ignore
    }
  }

  // ── Regenerate with same prompt, new random seed ──────────────────────────
  async function handleRegenerate() {
    if (!concept?.sdPrompt) return
    setRegen(true)
    setRegenError('')
    try {
      const url = await generateImage(concept.sdPrompt, concept.negativePrompt)
      onNewImage?.(url)
    } catch (err) {
      setRegenError(err.message)
    } finally {
      setRegen(false)
    }
  }

  return (
    <Card className="bg-card border-border">
      <CardContent className="flex flex-col gap-4 pt-5">
        {/* Square image */}
        <div className="aspect-square w-full overflow-hidden rounded-lg bg-muted">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={playlistName ? `Cover for ${playlistName}` : 'Generated playlist cover'}
              className="size-full object-cover"
            />
          ) : (
            <div className="size-full flex items-center justify-center text-muted-foreground text-sm">
              No image
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={handleDownload}
            disabled={!imageUrl}
            className="flex-1 text-sm font-medium h-9"
            style={{ backgroundColor: '#ffffff', color: '#000000' }}
          >
            Download
          </Button>

          <Button
            onClick={handleRegenerate}
            disabled={regenerating || !concept?.sdPrompt}
            variant="outline"
            className="flex-1 text-sm h-9"
          >
            {regenerating ? 'Generating…' : 'Regenerate'}
          </Button>

          <Button
            onClick={handleShare}
            disabled={!imageUrl}
            variant="secondary"
            className="text-sm h-9 px-3"
          >
            {copying ? 'Copied!' : 'Share'}
          </Button>
        </div>

        {regenError && (
          <p className="text-xs text-destructive">{regenError}</p>
        )}
      </CardContent>
    </Card>
  )
}
