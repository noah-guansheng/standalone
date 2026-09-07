type JournalVideoProps = {
  title: string
  videoUrl: string | null
  embedUrl: string | null
  posterUrl: string | null
  allowEmbed: boolean
}

function isDerivedEmbedUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:") {
      return false
    }
    const host = parsed.hostname.toLowerCase()
    if (
      host === "www.youtube.com" &&
      /^\/embed\/[A-Za-z0-9_-]+$/.test(parsed.pathname)
    ) {
      return true
    }
    return (
      host === "player.vimeo.com" && /^\/video\/\d+$/.test(parsed.pathname)
    )
  } catch {
    return false
  }
}

export default function JournalVideo({
  title,
  videoUrl,
  embedUrl,
  posterUrl,
  allowEmbed,
}: JournalVideoProps) {
  if (allowEmbed && embedUrl && isDerivedEmbedUrl(embedUrl)) {
    return (
      <div className="aspect-video overflow-hidden rounded-card bg-surface-subtle">
        <iframe
          src={embedUrl}
          title={title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  if (videoUrl) {
    return (
      <video
        className="w-full rounded-card bg-ink"
        controls
        playsInline
        poster={posterUrl ?? undefined}
        src={videoUrl}
      >
        {title}
      </video>
    )
  }

  return null
}
