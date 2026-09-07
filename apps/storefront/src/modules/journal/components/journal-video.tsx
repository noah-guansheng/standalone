type JournalVideoProps = {
  title: string
  videoUrl: string | null
  posterUrl: string | null
}

export default function JournalVideo({
  title,
  videoUrl,
  posterUrl,
}: JournalVideoProps) {
  if (!videoUrl) {
    return null
  }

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
