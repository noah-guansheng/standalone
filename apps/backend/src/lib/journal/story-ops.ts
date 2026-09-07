import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"

import { STORY_MODULE } from "../../modules/story"
import { storyChannelKind, storyVisibleToChannels } from "./channel"
import { deriveEmbedUrl } from "./embed"
import { isS3FileConfigured } from "./file-storage"
import { assertStoryPublishable } from "./publish-story"
import { nextUniqueHandle, slugifyHandle } from "./slug"
import type { StoryChannelKind, StoryStatus, StoryType } from "./types"

type Query = {
  graph: (input: {
    entity: string
    fields: string[]
    filters?: Record<string, unknown>
    pagination?: { skip?: number; take?: number }
  }) => Promise<{ data: Record<string, unknown>[] }>
}

type LinkService = {
  create: (data: Record<string, Record<string, string>>) => Promise<unknown>
  dismiss: (data: Record<string, Record<string, string>>) => Promise<unknown>
}

type StoryService = {
  createStories: (data: Record<string, unknown>) => Promise<StoryRecord>
  updateStories: (data: Record<string, unknown>) => Promise<StoryRecord>
  retrieveStory: (id: string) => Promise<StoryRecord>
  listStories: (
    filters?: Record<string, unknown>,
    config?: Record<string, unknown>
  ) => Promise<StoryRecord[]>
  listAndCountStories: (
    filters?: Record<string, unknown>,
    config?: Record<string, unknown>
  ) => Promise<[StoryRecord[], number]>
}

type FileService = {
  listFiles: (filters: { id?: string[] }) => Promise<FileRecord[]>
}

type Logger = {
  info: (message: string) => void
}

export type StoryRecord = {
  id: string
  handle: string
  title: string
  subtitle: string | null
  seo_title: string
  seo_description: string
  body: string
  type: StoryType
  status: StoryStatus
  cover_file_id: string | null
  video_file_id: string | null
  embed_url: string | null
  published_at: Date | string | null
  created_at?: Date | string
  updated_at?: Date | string
}

type FileRecord = {
  id: string
  url?: string | null
  mime_type?: string | null
  size?: number | null
}

export type StoryProductDto = {
  id: string
  handle: string
  title: string
  thumbnail: string | null
}

export type StoreStoryDto = {
  id: string
  handle: string
  title: string
  subtitle: string | null
  seo_title: string
  seo_description: string
  body: string
  type: StoryType
  cover_url: string | null
  video_url: string | null
  embed_url: string | null
  published_at: string | null
  products: StoryProductDto[]
}

export type AdminStoryDto = StoreStoryDto & {
  status: StoryStatus
  cover_file_id: string | null
  video_file_id: string | null
  sales_channel_id: string | null
  sales_channel_name: string | null
  product_ids: string[]
  updated_at: string | null
}

export type StoryWriteInput = {
  title?: string
  subtitle?: string | null
  handle?: string
  seo_title?: string
  seo_description?: string
  body?: string
  type?: StoryType
  cover_file_id?: string | null
  video_file_id?: string | null
  embed_url?: string | null
  sales_channel_id?: string
  product_ids?: string[]
}

type Scope = {
  resolve: (key: string) => unknown
}

function asList<T>(value: T | T[] | null | undefined): T[] {
  if (!value) {
    return []
  }
  return Array.isArray(value) ? value : [value]
}

function asIso(value: Date | string | null | undefined): string | null {
  if (!value) {
    return null
  }
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function getJournalServices(scope: Scope) {
  return {
    query: scope.resolve(ContainerRegistrationKeys.QUERY) as Query,
    link: scope.resolve(ContainerRegistrationKeys.LINK) as LinkService,
    story: scope.resolve(STORY_MODULE) as StoryService,
    file: scope.resolve(Modules.FILE) as FileService,
    logger: scope.resolve(ContainerRegistrationKeys.LOGGER) as Logger,
  }
}

export async function listAdminStories(
  scope: Scope,
  input: { limit?: number; offset?: number; status?: StoryStatus }
): Promise<{ stories: AdminStoryDto[]; count: number }> {
  const { story } = getJournalServices(scope)
  const limit = input.limit ?? 20
  const offset = input.offset ?? 0
  const filters = input.status ? { status: input.status } : {}
  const [rows, count] = await story.listAndCountStories(filters, {
    take: limit,
    skip: offset,
    order: { updated_at: "DESC" },
  })
  const stories = await Promise.all(rows.map((row) => toAdminStory(scope, row)))
  return { stories, count }
}

export async function retrieveAdminStory(
  scope: Scope,
  id: string
): Promise<AdminStoryDto> {
  const { story } = getJournalServices(scope)
  const row = await story.retrieveStory(id)
  return toAdminStory(scope, row)
}

export async function createAdminStory(
  scope: Scope,
  input: StoryWriteInput
): Promise<AdminStoryDto> {
  const { story, logger } = getJournalServices(scope)
  const payload = await normalizeWriteInput(scope, input)
  const created = await story.createStories({
    ...payload.fields,
    status: "draft",
    published_at: null,
  })
  await syncStoryLinks(scope, created.id, payload.sales_channel_id, payload.product_ids)
  logger.info(`[journal] create story_id=${created.id} action=create`)
  return toAdminStory(scope, created)
}

export async function updateAdminStory(
  scope: Scope,
  id: string,
  input: StoryWriteInput
): Promise<AdminStoryDto> {
  const { story, logger } = getJournalServices(scope)
  const existing = await story.retrieveStory(id)
  const payload = await normalizeWriteInput(scope, input, existing)
  const current = await loadStoryRelations(scope, id)
  const nextRelations = {
    sales_channel_id: payload.sales_channel_id ?? current.sales_channel_id,
    sales_channel_name: current.sales_channel_name,
    product_ids: payload.product_ids ?? current.product_ids,
    products: current.products,
  }
  if (payload.sales_channel_id && payload.sales_channel_id !== current.sales_channel_id) {
    nextRelations.sales_channel_name = (
      await retrieveSalesChannel(scope, payload.sales_channel_id)
    ).name
  }
  if (existing.status === "published") {
    await assertReadyToPublish(
      scope,
      {
        ...existing,
        ...payload.fields,
      } as StoryRecord,
      nextRelations
    )
  }
  const updated = await story.updateStories({ id, ...payload.fields })
  if (payload.sales_channel_id || payload.product_ids) {
    await syncStoryLinks(
      scope,
      id,
      nextRelations.sales_channel_id,
      payload.product_ids ?? current.product_ids
    )
  }
  logger.info(`[journal] update story_id=${id} action=update`)
  return toAdminStory(scope, updated)
}

export async function publishAdminStory(
  scope: Scope,
  id: string
): Promise<AdminStoryDto> {
  const { story, logger } = getJournalServices(scope)
  const existing = await story.retrieveStory(id)
  const relations = await loadStoryRelations(scope, id)
  await assertReadyToPublish(scope, existing, relations)
  const updated = await story.updateStories({
    id,
    status: "published",
    published_at: existing.published_at ?? new Date(),
  })
  logger.info(
    `[journal] publish story_id=${id} channel=${storyChannelKind(relations.sales_channel_name)}`
  )
  return toAdminStory(scope, updated)
}

export async function unpublishAdminStory(
  scope: Scope,
  id: string
): Promise<AdminStoryDto> {
  const { story, logger } = getJournalServices(scope)
  const updated = await story.updateStories({ id, status: "draft" })
  logger.info(`[journal] unpublish story_id=${id} action=unpublish`)
  return toAdminStory(scope, updated)
}

export async function listStoreStories(
  scope: Scope,
  input: {
    channelIds: string[]
    limit?: number
    offset?: number
    productId?: string
  }
): Promise<{ stories: StoreStoryDto[]; count: number }> {
  if (!input.channelIds.length) {
    return { stories: [], count: 0 }
  }
  const { story } = getJournalServices(scope)
  const rows = await story.listStories(
    { status: "published" },
    { order: { published_at: "DESC" }, take: 200, skip: 0 }
  )
  const mapped = (
    await Promise.all(rows.map((row) => toStoreStory(scope, row, input.channelIds)))
  ).filter((row): row is StoreStoryDto => Boolean(row))
  const filtered = input.productId
    ? mapped.filter((storyDto) =>
        storyDto.products.some((product) => product.id === input.productId)
      )
    : mapped
  const offset = input.offset ?? 0
  const limit = input.limit ?? 20
  return {
    stories: filtered.slice(offset, offset + limit),
    count: filtered.length,
  }
}

export async function retrieveStoreStory(
  scope: Scope,
  handle: string,
  channelIds: string[]
): Promise<StoreStoryDto> {
  if (!channelIds.length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Story not found.")
  }
  const { story } = getJournalServices(scope)
  const [row] = await story.listStories({ handle }, { take: 1 })
  if (!row || row.status !== "published") {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Story not found.")
  }
  const dto = await toStoreStory(scope, row, channelIds)
  if (!dto) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Story not found.")
  }
  return dto
}

async function normalizeWriteInput(
  scope: Scope,
  input: StoryWriteInput,
  existing?: StoryRecord
): Promise<{
  fields: Record<string, unknown>
  sales_channel_id?: string
  product_ids?: string[]
}> {
  const title = input.title ?? existing?.title
  if (!title?.trim()) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Title is required.")
  }
  const requestedHandle = slugifyHandle(input.handle ?? existing?.handle ?? title)
  if (!requestedHandle) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Handle is required.")
  }
  const handle = await uniqueHandle(scope, requestedHandle, existing?.id)
  const type = (input.type ?? existing?.type) as StoryType | undefined
  if (type !== "article" && type !== "video") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Story type must be article or video."
    )
  }
  let embedUrl =
    input.embed_url === undefined ? existing?.embed_url ?? null : input.embed_url
  let videoFileId =
    input.video_file_id === undefined
      ? existing?.video_file_id ?? null
      : input.video_file_id
  const channelId =
    input.sales_channel_id ??
    (existing
      ? (await loadStoryRelations(scope, existing.id)).sales_channel_id
      : undefined)
  const channelName = channelId
    ? (await retrieveSalesChannel(scope, channelId)).name
    : null
  const channelKind = channelName ? storyChannelKind(channelName) : null
  if (type === "article") {
    embedUrl = null
    videoFileId = null
  } else if (channelKind === "adult") {
    embedUrl = null
  } else if (embedUrl && !deriveEmbedUrl(embedUrl)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Embed URL must be a YouTube or Vimeo link."
    )
  }
  if (input.product_ids?.length && channelId) {
    await assertProductsInChannel(scope, input.product_ids, channelId)
  }
  return {
    fields: {
      title: title.trim(),
      subtitle: optionalText(input.subtitle, existing?.subtitle),
      handle,
      seo_title: (input.seo_title ?? existing?.seo_title ?? title).trim(),
      seo_description: (
        input.seo_description ??
        existing?.seo_description ??
        ""
      ).trim(),
      body: input.body ?? existing?.body ?? "",
      type,
      cover_file_id:
        input.cover_file_id === undefined
          ? existing?.cover_file_id ?? null
          : input.cover_file_id,
      video_file_id: videoFileId,
      embed_url: embedUrl?.trim() || null,
    },
    sales_channel_id: input.sales_channel_id,
    product_ids: input.product_ids,
  }
}

async function assertReadyToPublish(
  scope: Scope,
  row: StoryRecord,
  relations: {
    sales_channel_id: string | null
    sales_channel_name: string | null
    product_ids: string[]
  }
): Promise<void> {
  if (!relations.sales_channel_id || !relations.sales_channel_name) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Publish requires a sales channel."
    )
  }
  await assertProductsInChannel(
    scope,
    relations.product_ids,
    relations.sales_channel_id
  )
  const { file } = getJournalServices(scope)
  const videoFile = row.video_file_id
    ? (await file.listFiles({ id: [row.video_file_id] }))[0]
    : undefined
  assertStoryPublishable({
    title: row.title,
    handle: row.handle,
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    body: row.body,
    cover_file_id: row.cover_file_id,
    type: row.type,
    video_file_id: row.video_file_id,
    embed_url: row.embed_url,
    product_ids: relations.product_ids,
    channel_kind: storyChannelKind(relations.sales_channel_name),
    node_env: process.env.NODE_ENV,
    s3_configured: isS3FileConfigured(),
    video_bytes: videoFile?.size ?? null,
    video_mime: videoFile?.mime_type ?? null,
  })
}

async function uniqueHandle(
  scope: Scope,
  handle: string,
  excludeId?: string
): Promise<string> {
  const { story } = getJournalServices(scope)
  const existing = await story.listStories({}, { take: 500, skip: 0 })
  const taken = new Set(
    existing
      .filter((row) => row.id !== excludeId)
      .map((row) => row.handle)
  )
  return nextUniqueHandle(handle, taken, excludeId)
}

async function syncStoryLinks(
  scope: Scope,
  storyId: string,
  salesChannelId: string | null | undefined,
  productIds: string[] | undefined
): Promise<void> {
  const { link } = getJournalServices(scope)
  const current = await loadStoryRelations(scope, storyId)
  if (salesChannelId && salesChannelId !== current.sales_channel_id) {
    if (current.sales_channel_id) {
      await link.dismiss({
        [STORY_MODULE]: { story_id: storyId },
        [Modules.SALES_CHANNEL]: { sales_channel_id: current.sales_channel_id },
      })
    }
    await link.create({
      [STORY_MODULE]: { story_id: storyId },
      [Modules.SALES_CHANNEL]: { sales_channel_id: salesChannelId },
    })
  }
  if (!productIds) {
    return
  }
  const next = Array.from(new Set(productIds))
  const remove = current.product_ids.filter((id) => !next.includes(id))
  const add = next.filter((id) => !current.product_ids.includes(id))
  for (const productId of remove) {
    await link.dismiss({
      [STORY_MODULE]: { story_id: storyId },
      [Modules.PRODUCT]: { product_id: productId },
    })
  }
  for (const productId of add) {
    await link.create({
      [STORY_MODULE]: { story_id: storyId },
      [Modules.PRODUCT]: { product_id: productId },
    })
  }
}

async function toAdminStory(scope: Scope, row: StoryRecord): Promise<AdminStoryDto> {
  const store = await toStoreStory(scope, row, null)
  const relations = await loadStoryRelations(scope, row.id)
  return {
    ...store!,
    status: row.status,
    cover_file_id: row.cover_file_id,
    video_file_id: row.video_file_id,
    sales_channel_id: relations.sales_channel_id,
    sales_channel_name: relations.sales_channel_name,
    product_ids: relations.product_ids,
    updated_at: asIso(row.updated_at),
    embed_url: row.embed_url,
  }
}

async function toStoreStory(
  scope: Scope,
  row: StoryRecord,
  channelIds: string[] | null
): Promise<StoreStoryDto | null> {
  const relations = await loadStoryRelations(scope, row.id)
  if (channelIds && !storyVisibleToChannels(relations.sales_channel_id, channelIds)) {
    return null
  }
  const files = await resolveFileUrls(scope, [
    row.cover_file_id,
    row.video_file_id,
  ])
  const channelKind: StoryChannelKind = storyChannelKind(
    relations.sales_channel_name
  )
  const embedUrl =
    channelKind === "pet" ? deriveEmbedUrl(row.embed_url) : null
  return {
    id: row.id,
    handle: row.handle,
    title: row.title,
    subtitle: row.subtitle,
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    body: row.body,
    type: row.type,
    cover_url: files.get(row.cover_file_id ?? "") ?? null,
    video_url: files.get(row.video_file_id ?? "") ?? null,
    embed_url: embedUrl,
    published_at: asIso(row.published_at),
    products: relations.products,
  }
}

async function loadStoryRelations(scope: Scope, storyId: string): Promise<{
  sales_channel_id: string | null
  sales_channel_name: string | null
  product_ids: string[]
  products: StoryProductDto[]
}> {
  const { query } = getJournalServices(scope)
  const { data } = await query.graph({
    entity: "story",
    fields: [
      "id",
      "sales_channel.id",
      "sales_channel.name",
      "product.id",
      "product.handle",
      "product.title",
      "product.thumbnail",
      "products.id",
      "products.handle",
      "products.title",
      "products.thumbnail",
    ],
    filters: { id: storyId },
  })
  const row = data[0] ?? {}
  const channel = asList(
    (row.sales_channel ?? row.sales_channels) as
      | { id?: string; name?: string }
      | { id?: string; name?: string }[]
      | undefined
  )[0]
  const products = asList(
    (row.products ?? row.product) as
      | StoryProductDto
      | StoryProductDto[]
      | undefined
  )
    .filter((product) => product?.id)
    .map((product) => ({
      id: product.id,
      handle: product.handle,
      title: product.title,
      thumbnail: product.thumbnail ?? null,
    }))
  return {
    sales_channel_id: channel?.id ?? null,
    sales_channel_name: channel?.name ?? null,
    product_ids: products.map((product) => product.id),
    products,
  }
}

async function resolveFileUrls(
  scope: Scope,
  ids: Array<string | null | undefined>
): Promise<Map<string, string>> {
  const fileIds = ids.filter((id): id is string => Boolean(id))
  if (!fileIds.length) {
    return new Map()
  }
  const { file } = getJournalServices(scope)
  const files = await file.listFiles({ id: fileIds })
  return new Map(
    files
      .filter((item) => item.id && item.url)
      .map((item) => [item.id, item.url as string])
  )
}

async function retrieveSalesChannel(scope: Scope, id: string): Promise<{
  id: string
  name: string
}> {
  const { query } = getJournalServices(scope)
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
    filters: { id },
  })
  const channel = data[0]
  if (!channel?.id) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "Sales channel not found."
    )
  }
  return {
    id: String(channel.id),
    name: String(channel.name ?? ""),
  }
}

async function assertProductsInChannel(
  scope: Scope,
  productIds: string[],
  salesChannelId: string
): Promise<void> {
  if (!productIds.length) {
    return
  }
  const { query } = getJournalServices(scope)
  const { data } = await query.graph({
    entity: "product",
    fields: ["id", "sales_channels.id"],
    filters: { id: productIds },
  })
  const allowed = new Set(
    data
      .filter((product) =>
        asList(product.sales_channels as { id?: string }[] | undefined).some(
          (channel) => channel?.id === salesChannelId
        )
      )
      .map((product) => String(product.id))
  )
  if (productIds.some((id) => !allowed.has(id))) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Linked products must belong to the story sales channel."
    )
  }
}

function optionalText(
  value: string | null | undefined,
  fallback: string | null | undefined
): string | null {
  if (value === undefined) {
    return fallback ?? null
  }
  const trimmed = value?.trim() ?? ""
  return trimmed || null
}
