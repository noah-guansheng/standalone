const ALLOWED_LINK = /^https?:\/\//i

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function inlineMarkdown(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, href: string) => {
      if (!ALLOWED_LINK.test(href)) {
        return escapeHtml(label)
      }
      return `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${label}</a>`
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
}

/**
 * Render a safe subset of markdown. Admin HTML is escaped first.
 */
export function renderJournalMarkdown(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n")
  const html: string[] = []
  let listOpen = false

  const closeList = () => {
    if (listOpen) {
      html.push("</ul>")
      listOpen = false
    }
  }

  for (const rawLine of lines) {
    const line = escapeHtml(rawLine)
    const heading = /^(#{1,3})\s+(.+)$/.exec(line)
    if (heading) {
      closeList()
      const level = heading[1].length
      html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`)
      continue
    }
    const listItem = /^[-*]\s+(.+)$/.exec(line)
    if (listItem) {
      if (!listOpen) {
        html.push("<ul>")
        listOpen = true
      }
      html.push(`<li>${inlineMarkdown(listItem[1])}</li>`)
      continue
    }
    if (!line.trim()) {
      closeList()
      continue
    }
    closeList()
    html.push(`<p>${inlineMarkdown(line)}</p>`)
  }
  closeList()
  return html.join("")
}
