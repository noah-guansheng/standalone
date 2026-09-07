import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Book } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Table, toast } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"

import { adminFetch } from "../../lib/admin-fetch"

const PAGE_SIZE = 20

type AdminStory = {
  id: string
  title: string
  handle: string
  type: "article" | "video"
  status: "draft" | "published"
  sales_channel_name: string | null
}

type StoryListResponse = {
  stories: AdminStory[]
  count: number
}

const JournalStoriesPage = () => {
  const [stories, setStories] = useState<AdminStory[]>([])
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(offset),
      })
      const data = await adminFetch<StoryListResponse>(
        `/admin/journal-stories?${params.toString()}`
      )
      setStories(data.stories)
      setCount(data.count)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    } finally {
      setLoading(false)
    }
  }, [offset])

  useEffect(() => {
    void load()
  }, [load])

  const page = Math.floor(offset / PAGE_SIZE) + 1
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Journal stories</Heading>
          <p className="text-ui-fg-subtle mt-1 text-sm">
            Create shoppable journal pages. Cover image and at least one product
            are required to publish. Video files must be mp4 or webm, 100 MB or
            smaller.
          </p>
        </div>
        <Link to="/journal-stories/new">
          <Button size="small">Create story</Button>
        </Link>
      </div>
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Title</Table.HeaderCell>
            <Table.HeaderCell>Handle</Table.HeaderCell>
            <Table.HeaderCell>Type</Table.HeaderCell>
            <Table.HeaderCell>Channel</Table.HeaderCell>
            <Table.HeaderCell>Status</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {stories.map((story) => (
            <Table.Row key={story.id}>
              <Table.Cell>
                <Link
                  className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
                  to={`/journal-stories/${story.id}`}
                >
                  {story.title}
                </Link>
              </Table.Cell>
              <Table.Cell className="text-ui-fg-subtle">{story.handle}</Table.Cell>
              <Table.Cell>{story.type}</Table.Cell>
              <Table.Cell className="text-ui-fg-subtle">
                {story.sales_channel_name ?? "Unset"}
              </Table.Cell>
              <Table.Cell>
                <Badge color={story.status === "published" ? "green" : "grey"}>
                  {story.status}
                </Badge>
              </Table.Cell>
            </Table.Row>
          ))}
          {!loading && !stories.length && (
            <Table.Row>
              <Table.Cell className="text-ui-fg-subtle">
                No journal stories yet.
              </Table.Cell>
              <Table.Cell />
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

export const config = defineRouteConfig({
  label: "Journal stories",
  icon: Book,
})

export default JournalStoriesPage
