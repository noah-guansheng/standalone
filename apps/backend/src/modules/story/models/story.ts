import { model } from "@medusajs/framework/utils"

const Story = model.define("story", {
  id: model.id().primaryKey(),
  handle: model.text().unique(),
  title: model.text(),
  subtitle: model.text().nullable(),
  seo_title: model.text(),
  seo_description: model.text(),
  body: model.text(),
  type: model.enum(["article", "video"]),
  status: model.enum(["draft", "published"]).default("draft"),
  cover_file_id: model.text().nullable(),
  video_file_id: model.text().nullable(),
  embed_url: model.text().nullable(),
  published_at: model.dateTime().nullable(),
})

export default Story
