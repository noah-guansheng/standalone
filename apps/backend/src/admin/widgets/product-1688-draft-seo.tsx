import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Text } from "@medusajs/ui"

import { is1688ListingProduct } from "../../lib/product-listing/is-1688-listing"

type Product1688DraftSeoWidgetProps = {
  data?: {
    status?: string | null
    handle?: string | null
    metadata?: Record<string, unknown> | null
  }
}

const Product1688DraftSeoWidget = ({
  data,
}: Product1688DraftSeoWidgetProps) => {
  if (!data || data.status !== "draft" || !is1688ListingProduct(data)) {
    return null
  }

  return (
    <Container className="px-6 py-4">
      <Heading level="h2">SEO before publish</Heading>
      <Text className="text-ui-fg-subtle mt-1" size="small">
        This 1688 listing is still a draft. Edit the English title, handle,
        subtitle, and description here, or POST the same offer_id again from the
        listing tool. Publish from Batch manage when the copy is ready.
      </Text>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.before",
})

export default Product1688DraftSeoWidget
