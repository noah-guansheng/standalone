import { defineRouteConfig } from "@medusajs/admin-sdk"
import { SquaresPlus } from "@medusajs/icons"
import {
  Badge,
  Button,
  Checkbox,
  Container,
  Heading,
  Table,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { is1688ListingProduct } from "../../../lib/product-listing/is-1688-listing"
import { adminFetch } from "../../lib/admin-fetch"
import {
  type AdminProduct,
  type ProductStatus,
  batchSetProductStatus,
  collectProductIds,
} from "../../lib/product-batch"

const PAGE_SIZE = 50

type ProductListResponse = {
  products: AdminProduct[]
  count: number
}

type StatusFilter = "all" | "draft" | "published" | "listings"

const ProductBatchPage = () => {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("draft")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [acting, setActing] = useState(false)
  const prompt = usePrompt()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (statusFilter === "listings") {
        const listings = await list1688Drafts()
        setCount(listings.length)
        setProducts(listings.slice(offset, offset + PAGE_SIZE))
        return
      }
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(offset),
        fields: "id,title,handle,status,metadata",
        order: "-created_at",
      })
      if (statusFilter !== "all") {
        params.append("status[]", statusFilter)
      }
      const data = await adminFetch<ProductListResponse>(
        `/admin/products?${params.toString()}`
      )
      setProducts(data.products)
      setCount(data.count)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }, [offset, statusFilter])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    setSelected(new Set())
  }, [offset, statusFilter])

  const pageIds = useMemo(() => products.map((product) => product.id), [products])
  const allOnPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id))
  const page = Math.floor(offset / PAGE_SIZE) + 1
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))

  const toggleOne = (id: string) => {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const togglePage = () => {
    setSelected((current) => {
      const next = new Set(current)
      if (allOnPageSelected) {
        for (const id of pageIds) {
          next.delete(id)
        }
      } else {
        for (const id of pageIds) {
          next.add(id)
        }
      }
      return next
    })
  }

  const selectAllMatching = async () => {
    setActing(true)
    try {
      const ids = await collectProductIds({
        status:
          statusFilter === "published"
            ? "published"
            : statusFilter === "all"
              ? undefined
              : "draft",
        listingsOnly: statusFilter === "listings",
      })
      setSelected(new Set(ids))
      toast.success(`Selected ${ids.length} products.`)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setActing(false)
    }
  }

  const runSelectedStatus = async (status: Extract<ProductStatus, "draft" | "published">) => {
    const ids = Array.from(selected)
    if (!ids.length) {
      toast.error("Select at least one product.")
      return
    }
    setActing(true)
    try {
      await batchSetProductStatus(ids, status)
      toast.success("Batch update completed.")
      setSelected(new Set())
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setActing(false)
    }
  }

  const deleteSelected = async () => {
    const ids = Array.from(selected)
    if (!ids.length) {
      toast.error("Select at least one product.")
      return
    }
    const confirmed = await prompt({
      title: "Delete selected products?",
      description: `This permanently deletes ${ids.length} product${
        ids.length === 1 ? "" : "s"
      }. Draft imports can be re-imported after delete.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    })
    if (!confirmed) {
      return
    }
    setActing(true)
    try {
      await adminFetch("/admin/products/batch", {
        method: "POST",
        body: JSON.stringify({ delete: ids }),
      })
      toast.success("Batch update completed.")
      setSelected(new Set())
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setActing(false)
    }
  }

  const publishAll1688Drafts = async () => {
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
      setSelected(new Set())
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setActing(false)
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Batch manage products</Heading>
          <p className="text-ui-fg-subtle mt-1 text-sm">
            After 1688 listing, publish drafts in one step. Or select products
            to publish, unpublish, or delete.
          </p>
        </div>
        <div className="flex items-center gap-x-2">
          <Button
            size="small"
            disabled={acting}
            onClick={() => void publishAll1688Drafts()}
          >
            Publish all 1688 drafts
          </Button>
          <Button
            size="small"
            variant="secondary"
            disabled={!selected.size || acting}
            onClick={() => void runSelectedStatus("published")}
          >
            Publish selected
          </Button>
          <Button
            size="small"
            variant="secondary"
            disabled={!selected.size || acting}
            onClick={() => void runSelectedStatus("draft")}
          >
            Unpublish
          </Button>
          <Button
            size="small"
            variant="danger"
            disabled={!selected.size || acting}
            onClick={() => void deleteSelected()}
          >
            Delete
          </Button>
        </div>
      </div>
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-x-2">
          {(["draft", "listings", "published", "all"] as StatusFilter[]).map(
            (filter) => (
              <Button
                key={filter}
                size="small"
                variant={statusFilter === filter ? "primary" : "secondary"}
                onClick={() => {
                  setOffset(0)
                  setStatusFilter(filter)
                }}
              >
                {filterLabel(filter)}
              </Button>
            )
          )}
          <Button
            size="small"
            variant="secondary"
            disabled={acting || loading || count === 0}
            onClick={() => void selectAllMatching()}
          >
            Select all in filter
          </Button>
        </div>
        <p className="text-ui-fg-subtle text-sm">
          {selected.size} selected · {count} products
        </p>
      </div>
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell className="w-10">
              <Checkbox
                checked={allOnPageSelected}
                onCheckedChange={() => togglePage()}
                disabled={!pageIds.length}
              />
            </Table.HeaderCell>
            <Table.HeaderCell>Title</Table.HeaderCell>
            <Table.HeaderCell>Handle</Table.HeaderCell>
            <Table.HeaderCell>Status</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {products.map((product) => (
            <Table.Row key={product.id}>
              <Table.Cell>
                <Checkbox
                  checked={selected.has(product.id)}
                  onCheckedChange={() => toggleOne(product.id)}
                />
              </Table.Cell>
              <Table.Cell>
                <Link
                  className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
                  to={`/products/${product.id}`}
                >
                  {product.title}
                </Link>
              </Table.Cell>
              <Table.Cell className="text-ui-fg-subtle">
                {product.handle}
              </Table.Cell>
              <Table.Cell>
                <Badge
                  color={product.status === "published" ? "green" : "grey"}
                >
                  {product.status}
                </Badge>
              </Table.Cell>
            </Table.Row>
          ))}
          {!loading && !products.length && (
            <Table.Row>
              <Table.Cell className="text-ui-fg-subtle">
                No products in this filter.
              </Table.Cell>
              <Table.Cell />
              <Table.Cell />
              <Table.Cell />
            </Table.Row>
          )}
        </Table.Body>
      </Table>
      <div className="flex items-center justify-between px-6 py-4">
        <p className="text-ui-fg-subtle text-sm">
          Page {page} of {totalPages}
        </p>
        <div className="flex items-center gap-x-2">
          <Button
            size="small"
            variant="secondary"
            disabled={offset === 0 || loading}
            onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
          >
            Previous
          </Button>
          <Button
            size="small"
            variant="secondary"
            disabled={offset + PAGE_SIZE >= count || loading}
            onClick={() => setOffset(offset + PAGE_SIZE)}
          >
            Next
          </Button>
        </div>
      </div>
    </Container>
  )
}

function filterLabel(filter: StatusFilter): string {
  if (filter === "all") {
    return "All"
  }
  if (filter === "draft") {
    return "Draft"
  }
  if (filter === "published") {
    return "Published"
  }
  return "1688 drafts"
}

async function list1688Drafts(): Promise<AdminProduct[]> {
  const collected: AdminProduct[] = []
  let offset = 0
  let total = Number.POSITIVE_INFINITY
  while (offset < total) {
    const params = new URLSearchParams({
      limit: "100",
      offset: String(offset),
      fields: "id,title,handle,status,metadata",
      order: "-created_at",
    })
    params.append("status[]", "draft")
    const data = await adminFetch<ProductListResponse>(
      `/admin/products?${params.toString()}`
    )
    total = data.count
    collected.push(...data.products.filter(is1688ListingProduct))
    offset += 100
    if (!data.products.length) {
      break
    }
  }
  return collected
}

export const config = defineRouteConfig({
  label: "Batch manage",
  icon: SquaresPlus,
  nested: "/products",
})

export default ProductBatchPage
