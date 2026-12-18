import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261218142238 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop constraint if exists "bonde_handle_unique";`);
    this.addSql(`create table if not exists "bonde" ("id" text not null, "handle" text not null, "merke" text not null, "navn" text not null, "sted" text not null, "omtale" text null, "bilde" text null, "bilde_fokus" text null, "bilde_zoom" real null, "instagram" text null, "status" text check ("status" in ('soknad', 'godkjent', 'avvist')) not null default 'soknad', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "bonde_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_bonde_handle_unique" ON "bonde" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_bonde_deleted_at" ON "bonde" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "bonde" cascade;`);
  }

}
