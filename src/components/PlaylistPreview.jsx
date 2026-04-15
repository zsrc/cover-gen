import { cn } from '@/lib/utils'

export default function PlaylistPreview({ playlist, className }) {
  if (!playlist) return null

  const { name, imageUrl, tracks = [] } = playlist
  const preview = tracks.slice(0, 8)

  return (
    <div className={cn('flex items-start gap-4', className)}>
      {/* Cover thumbnail */}
      {imageUrl && (
        <img
          src={imageUrl}
          alt={name}
          className="size-14 rounded-md object-cover shrink-0 border border-border"
        />
      )}

      <div className="min-w-0">
        <p className="font-semibold text-sm truncate">{name}</p>
        <p className="text-xs text-muted-foreground mb-2">
          {tracks.length} track{tracks.length !== 1 ? 's' : ''}
        </p>

        <ul className="flex flex-col gap-0.5">
          {preview.map((t, i) => (
            <li key={i} className="text-xs text-muted-foreground truncate">
              <span className="text-foreground/70">{t.name}</span>
              {' — '}
              <span>{t.artists.join(', ')}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
