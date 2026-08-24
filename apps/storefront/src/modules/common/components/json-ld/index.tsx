/**
 * Renders structured data as an inline JSON-LD script. Server-only: the
 * payload is serialized during SSR so crawlers see it in the raw HTML.
 *
 * Serialization escapes <, > and & because admin-controlled values (product
 * titles, descriptions) flow into this payload; a raw `</script>` sequence
 * in one of them would otherwise close the script tag early (XSS surface).
 * The \uXXXX escapes parse back to the same JSON.
 */
export default function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[]
}) {
  const serialized = JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  )
}
