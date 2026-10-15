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

function isAllowedUrl(value: string): boolean {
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

function rehypeJournalSafeMedia() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName === "a") {
        const href = node.properties?.href
        if (typeof href !== "string" || !isAllowedUrl(href)) {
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
      if (typeof src !== "string" || !isAllowedUrl(src)) {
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
