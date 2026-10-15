import type { Element, Root } from "hast"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import rehypeStringify from "rehype-stringify"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { visit } from "unist-util-visit"

const journalSanitizeSchema: typeof defaultSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "rel", "target"],
    img: [...(defaultSchema.attributes?.img ?? []), "loading", "decoding"],
    div: [...(defaultSchema.attributes?.div ?? []), "className"],
  },
}

export function isAllowedJournalUrl(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return true
  }
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

const MARKDOWN_IMAGE_SOURCE =
  String.raw`!\[([^\]]*)\]\(\s*<?((?:https?:\/\/|\/)[^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)`
const HTML_IMAGE_SOURCE = String.raw`<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>`

function markdownImageRe() {
  return new RegExp(MARKDOWN_IMAGE_SOURCE, "gi")
}

function htmlImageRe() {
  return new RegExp(HTML_IMAGE_SOURCE, "gi")
}

export type JournalMarkdownImage = {
  url: string
  alt: string
}

/**
 * Collect http(s) or root-relative images from markdown `![]()` and leftover
 * `<img src>` tags. Used to feed the Journal carousel without a second parse.
 */
export function extractMarkdownImages(
  markdown: string
): JournalMarkdownImage[] {
  const images: JournalMarkdownImage[] = []
  const seen = new Set<string>()

  const push = (url: string, alt: string) => {
    const trimmed = url.trim()
    if (!isAllowedJournalUrl(trimmed) || seen.has(trimmed)) {
      return
    }
    seen.add(trimmed)
    images.push({ url: trimmed, alt: alt.trim() })
  }

  let match: RegExpExecArray | null
  const markdownRe = markdownImageRe()
  while ((match = markdownRe.exec(markdown))) {
    push(match[2], match[1] ?? "")
  }
  const htmlRe = htmlImageRe()
  while ((match = htmlRe.exec(markdown))) {
    push(match[1], "")
  }
  return images
}

/**
 * Drop body images that will be shown in the carousel so the same large
 * photo is not duplicated inline.
 */
export function stripMarkdownImages(markdown: string): string {
  return markdown
    .replace(markdownImageRe(), "")
    .replace(htmlImageRe(), "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function rehypeJournalSafeMedia() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName === "a") {
        const href = node.properties?.href
        if (typeof href !== "string" || !isAllowedJournalUrl(href)) {
          delete node.properties.href
          node.tagName = "span"
          return
        }
        node.properties.rel = ["noopener", "noreferrer"]
        return
      }

      if (node.tagName !== "img") {
        return
      }
      const src = node.properties?.src
      if (typeof src !== "string" || !isAllowedJournalUrl(src)) {
        if (parent && typeof index === "number") {
          parent.children.splice(index, 1)
          return index
        }
        node.tagName = "span"
        node.properties = {}
        node.children = []
        return
      }
      node.properties.loading = "lazy"
      node.properties.decoding = "async"
    })
  }
}

function rehypeWrapTables() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "table" || !parent || typeof index !== "number") {
        return
      }
      if (parent.type === "element" && parent.tagName === "div") {
        const className = parent.properties?.className
        const classes = Array.isArray(className)
          ? className.map(String)
          : typeof className === "string"
            ? [className]
            : []
        if (classes.includes("journal-table-wrap")) {
          return
        }
      }
      const wrapper: Element = {
        type: "element",
        tagName: "div",
        properties: { className: ["journal-table-wrap"] },
        children: [node],
      }
      parent.children[index] = wrapper
    })
  }
}

/**
 * Render Journal markdown to sanitized HTML.
 * GFM tables and images are supported. Raw HTML from Admin is not.
 */
export function renderJournalMarkdown(markdown: string): string {
  if (!markdown.trim()) {
    return ""
  }

  const file = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize, journalSanitizeSchema)
    .use(rehypeJournalSafeMedia)
    .use(rehypeWrapTables)
    .use(rehypeStringify)
    .processSync(markdown)

  return String(file)
}
