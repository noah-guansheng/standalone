import { Button, Container, Heading, Input, Label, Textarea, toast } from "@medusajs/ui"
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"

import { adminFetch } from "../../../lib/admin-fetch"

const VIDEO_MAX_BYTES = 100 * 1024 * 1024

type AdminStory = {
  id: string
  title: string
  subtitle: string | null
  handle: string
  seo_title: string
  seo_description: string
  body: string
  type: "article" | "video"
  status: "draft" | "published"
  cover_file_id: string | null
  video_file_id: string | null
  embed_url: string | null
  cover_url: string | null
  video_url: string | null
  sales_channel_id: string | null
  sales_channel_name: string | null
  product_ids: string[]
}

type SalesChannel = { id: string; name: string }
type AdminProduct = { id: string; title: string; handle: string }

type FormState = {
  title: string
  subtitle: string
  handle: string
  seo_title: string
  seo_description: string
  body: string
  type: "article" | "video"
  sales_channel_id: string
  product_ids: string[]
  cover_file_id: string
  video_file_id: string
  embed_url: string
  cover_url: string
  video_url: string
}

const emptyForm: FormState = {
  title: "",
  subtitle: "",
  handle: "",
  seo_title: "",
  seo_description: "",
  body: "",
  type: "article",
  sales_channel_id: "",
  product_ids: [],
  cover_file_id: "",
  video_file_id: "",
  embed_url: "",
  cover_url: "",
  video_url: "",
}

const JournalStoryFormPage = () => {
  const { id } = useParams<{ id: string }>()
  const isNew = id === "new"
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [status, setStatus] = useState<"draft" | "published">("draft")
  const [channels, setChannels] = useState<SalesChannel[]>([])
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!isNew)

  const selectedChannel = useMemo(
    () => channels.find((channel) => channel.id === form.sales_channel_id),
    [channels, form.sales_channel_id]
  )
  const isPetChannel = /pet/i.test(selectedChannel?.name ?? "")

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const loadChannels = useCallback(async () => {
    const data = await adminFetch<{ sales_channels: SalesChannel[] }>(
      "/admin/sales-channels?limit=50"
    )
    setChannels(data.sales_channels)
  }, [])

  const loadProducts = useCallback(async (salesChannelId: string) => {
    if (!salesChannelId) {
      setProducts([])
      return
    }
    const params = new URLSearchParams({
      limit: "50",
      fields: "id,title,handle",
    })
    params.append("sales_channel_id[]", salesChannelId)
    const data = await adminFetch<{ products: AdminProduct[] }>(
      `/admin/products?${params.toString()}`
    )
    setProducts(data.products)
  }, [])

  useEffect(() => {
    void loadChannels().catch((error) => {
      toast.error(error instanceof Error ? error.message : String(error))
    })
  }, [loadChannels])

  useEffect(() => {
    void loadProducts(form.sales_channel_id).catch((error) => {
      toast.error(error instanceof Error ? error.message : String(error))
    })
  }, [form.sales_channel_id, loadProducts])

  useEffect(() => {
    if (isNew || !id) {
      return
    }
    setLoading(true)
    void adminFetch<{ story: AdminStory }>(`/admin/journal-stories/${id}`)
      .then(({ story }) => {
        setStatus(story.status)
        setForm({
          title: story.title,
          subtitle: story.subtitle ?? "",
          handle: story.handle,
          seo_title: story.seo_title,
          seo_description: story.seo_description,
          body: story.body,
          type: story.type,
          sales_channel_id: story.sales_channel_id ?? "",
          product_ids: story.product_ids,
          cover_file_id: story.cover_file_id ?? "",
          video_file_id: story.video_file_id ?? "",
          embed_url: story.embed_url ?? "",
          cover_url: story.cover_url ?? "",
          video_url: story.video_url ?? "",
        })
      })
      .catch((error) => {
        toast.error(error instanceof Error ? error.message : String(error))
      })
      .finally(() => setLoading(false))
  }, [id, isNew])

  const payload = () => ({
    title: form.title,
    subtitle: form.subtitle || null,
    handle: form.handle,
    seo_title: form.seo_title,
    seo_description: form.seo_description,
    body: form.body,
    type: form.type,
    sales_channel_id: form.sales_channel_id,
    product_ids: form.product_ids,
    cover_file_id: form.cover_file_id || null,
    video_file_id: form.type === "video" ? form.video_file_id || null : null,
    embed_url:
      form.type === "video" && isPetChannel ? form.embed_url || null : null,
  })

  const save = async () => {
    setSaving(true)
    try {
      if (isNew) {
        const data = await adminFetch<{ story: AdminStory }>("/admin/journal-stories", {
          method: "POST",
          body: JSON.stringify(payload()),
        })
        toast.success("Draft saved.")
        navigate(`/journal-stories/${data.story.id}`)
        return
      }
      await adminFetch(`/admin/journal-stories/${id}`, {
        method: "POST",
        body: JSON.stringify(payload()),
      })
      toast.success("Draft saved.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    } finally {
      setSaving(false)
    }
  }

  const publish = async () => {
    if (isNew || !id) {
      toast.error("Save the draft before publishing.")
      return
    }
    setSaving(true)
    try {
      await adminFetch(`/admin/journal-stories/${id}`, {
        method: "POST",
        body: JSON.stringify(payload()),
      })
      const data = await adminFetch<{ story: AdminStory }>(
        `/admin/journal-stories/${id}/publish`,
        { method: "POST" }
      )
      setStatus(data.story.status)
      toast.success("Story published.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    } finally {
      setSaving(false)
    }
  }

  const unpublish = async () => {
    if (isNew || !id) {
      return
    }
    setSaving(true)
    try {
      const data = await adminFetch<{ story: AdminStory }>(
        `/admin/journal-stories/${id}/unpublish`,
        { method: "POST" }
      )
      setStatus(data.story.status)
      toast.success("Story unpublished.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    } finally {
      setSaving(false)
    }
  }

  const uploadFile = async (
    file: File,
    kind: "cover" | "video"
  ): Promise<void> => {
    if (kind === "video" && file.size > VIDEO_MAX_BYTES) {
      toast.error("Video must be 100 MB or smaller.")
      return
    }
    if (kind === "video" && !["video/mp4", "video/webm"].includes(file.type)) {
      toast.error("Video must be an mp4 or webm file.")
      return
    }
    const body = new FormData()
    body.append("files", file)
    const response = await fetch("/admin/uploads", {
      method: "POST",
      credentials: "include",
      body,
    })
    if (!response.ok) {
      const errorBody = (await response.json().catch(() => ({}))) as {
        message?: string
      }
      throw new Error(errorBody.message || response.statusText)
    }
    const data = (await response.json()) as {
      files?: { id: string; url?: string }[]
    }
    const uploaded = data.files?.[0]
    if (!uploaded?.id) {
      throw new Error("Upload did not return a file id.")
    }
    if (kind === "cover") {
      setForm((current) => ({
        ...current,
        cover_file_id: uploaded.id,
        cover_url: uploaded.url ?? current.cover_url,
      }))
      return
    }
    setForm((current) => ({
      ...current,
      video_file_id: uploaded.id,
      video_url: uploaded.url ?? current.video_url,
    }))
  }

  const toggleProduct = (productId: string) => {
    setForm((current) => {
      const selected = current.product_ids.includes(productId)
        ? current.product_ids.filter((id) => id !== productId)
        : [...current.product_ids, productId]
      return { ...current, product_ids: selected }
    })
  }

  if (loading) {
    return (
      <Container className="p-6">
        <p className="text-ui-fg-subtle text-sm">Loading story...</p>
      </Container>
    )
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">{isNew ? "Create journal story" : form.title}</Heading>
          <p className="text-ui-fg-subtle mt-1 text-sm">
            Status: {status}. Adult video needs an uploaded file. Pet video can
            use a file or a YouTube / Vimeo link.
          </p>
        </div>
        <div className="flex items-center gap-x-2">
          <Link to="/journal-stories">
            <Button size="small" variant="secondary">
              Back
            </Button>
          </Link>
          <Button size="small" variant="secondary" disabled={saving} onClick={() => void save()}>
            Save draft
          </Button>
          {status === "published" ? (
            <Button size="small" variant="secondary" disabled={saving} onClick={() => void unpublish()}>
              Unpublish
            </Button>
          ) : (
            <Button size="small" disabled={saving} onClick={() => void publish()}>
              Publish
            </Button>
          )}
        </div>
      </div>
      <div className="grid gap-6 px-6 py-6 small:grid-cols-2">
        <Field label="Title">
          <Input value={form.title} onChange={(event) => setField("title", event.target.value)} />
        </Field>
        <Field label="Handle">
          <Input value={form.handle} onChange={(event) => setField("handle", event.target.value)} />
        </Field>
        <Field label="Subtitle">
          <Input value={form.subtitle} onChange={(event) => setField("subtitle", event.target.value)} />
        </Field>
        <Field label="Type">
          <select
            className="border-ui-border-base bg-ui-bg-field w-full rounded-md border px-2 py-1.5 text-sm"
            value={form.type}
            onChange={(event) => setField("type", event.target.value as FormState["type"])}
          >
            <option value="article">Article</option>
            <option value="video">Video</option>
          </select>
        </Field>
        <Field label="Sales channel">
          <select
            className="border-ui-border-base bg-ui-bg-field w-full rounded-md border px-2 py-1.5 text-sm"
            value={form.sales_channel_id}
            onChange={(event) => {
              setForm((current) => ({
                ...current,
                sales_channel_id: event.target.value,
                product_ids: [],
                embed_url: /pet/i.test(
                  channels.find((channel) => channel.id === event.target.value)?.name ?? ""
                )
                  ? current.embed_url
                  : "",
              }))
            }}
          >
            <option value="">Select a channel</option>
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {channel.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="SEO title">
          <Input value={form.seo_title} onChange={(event) => setField("seo_title", event.target.value)} />
        </Field>
        <div className="small:col-span-2">
          <Field label="SEO description">
            <Textarea
              rows={3}
              value={form.seo_description}
              onChange={(event) => setField("seo_description", event.target.value)}
            />
          </Field>
        </div>
        <div className="small:col-span-2">
          <Field label="Body (markdown)">
            <Textarea
              rows={10}
              value={form.body}
              onChange={(event) => setField("body", event.target.value)}
            />
          </Field>
        </div>
        <Field label="Cover image">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) {
                void uploadFile(file, "cover").catch((error) => {
                  toast.error(error instanceof Error ? error.message : String(error))
                })
              }
            }}
          />
          {form.cover_url ? (
            <img src={form.cover_url} alt="" className="mt-2 h-24 rounded-md object-cover" />
          ) : null}
        </Field>
        {form.type === "video" ? (
          <Field label="Video file (mp4 or webm, 100 MB max)">
            <input
              type="file"
              accept="video/mp4,video/webm"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) {
                  void uploadFile(file, "video").catch((error) => {
                    toast.error(error instanceof Error ? error.message : String(error))
                  })
                }
              }}
            />
            {form.video_file_id ? (
              <p className="text-ui-fg-subtle mt-1 text-xs">File saved.</p>
            ) : null}
          </Field>
        ) : null}
        {form.type === "video" && isPetChannel ? (
          <div className="small:col-span-2">
            <Field label="YouTube or Vimeo URL">
              <Input
                value={form.embed_url}
                onChange={(event) => setField("embed_url", event.target.value)}
              />
            </Field>
          </div>
        ) : null}
        <div className="small:col-span-2">
          <Label>Products in this channel</Label>
          <div className="mt-2 max-h-64 overflow-y-auto rounded-md border p-3">
            {products.map((product) => (
              <label key={product.id} className="mb-2 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.product_ids.includes(product.id)}
                  onChange={() => toggleProduct(product.id)}
                />
                <span>
                  {product.title}{" "}
                  <span className="text-ui-fg-subtle">({product.handle})</span>
                </span>
              </label>
            ))}
            {!products.length ? (
              <p className="text-ui-fg-subtle text-sm">
                Select a sales channel to load products.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </Container>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

export default JournalStoryFormPage
