import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Text, toast, usePrompt } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"

import {
  batchSetProductStatus,
  collectProductIds,
  count1688Drafts,
} from "../lib/product-batch"

const ProductListPublishDraftsWidget = () => {
  const [draftCount, setDraftCount] = useState<number | null>(null)
  const [acting, setActing] = useState(false)
  const prompt = usePrompt()

  const refresh = useCallback(async () => {
    try {
      setDraftCount(await count1688Drafts())
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const publishAll = async () => {
    setActing(true)
    try {
      const ids = await collectProductIds({
        status: "draft",
        listingsOnly: true,
      })
      if (!ids.length) {
        toast.error("No 1688 drafts to publish.")
        return
      }
      const confirmed = await prompt({
        title: `Publish ${ids.length} 1688 drafts?`,
        description:
          "They will go live on the storefront. Review titles and images first if you have not already.",
        confirmText: "Publish",
        cancelText: "Cancel",
      })
      if (!confirmed) {
        return
      }
      await batchSetProductStatus(ids, "published")
      toast.success(`Published ${ids.length} products.`)
      await refresh()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setActing(false)
    }
  }

  return (
    <Container className="mb-4 flex items-center justify-between px-6 py-4">
      <div>
        <Heading level="h2">Batch publish</Heading>
        <Text className="text-ui-fg-subtle mt-1" size="small">
          {draftCount == null
            ? "Checking unpublished 1688 listings..."
            : draftCount === 0
              ? "No unpublished 1688 listings. Use Batch manage for other products."
              : `${draftCount} 1688 draft${draftCount === 1 ? "" : "s"} ready to publish.`}
        </Text>
      </div>
      <div className="flex items-center gap-x-2">
        <Link to="/product-batch">
          <Button size="small" variant="secondary">
            Batch manage
          </Button>
        </Link>
        <Button
          size="small"
          disabled={acting || !draftCount}
          onClick={() => void publishAll()}
        >
          Publish 1688 drafts
        </Button>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.list.before",
})

export default ProductListPublishDraftsWidget
