import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20260907051616 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "story" drop constraint if exists "story_handle_unique";`);
    this.addSql(`create table if not exists "story" ("id" text not null, "handle" text not null, "title" text not null, "subtitle" text null, "seo_title" text not null, "seo_description" text not null, "body" text not null, "type" text check ("type" in ('article', 'video')) not null, "status" text check ("status" in ('draft', 'published')) not null default 'draft', "cover_file_id" text null, "video_file_id" text null, "embed_url" text null, "published_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "story_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_story_handle_unique" ON "story" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_story_deleted_at" ON "story" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "story" cascade;`);
  }

}
