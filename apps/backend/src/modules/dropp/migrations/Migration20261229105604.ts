import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261229105604 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`drop table if exists "droppandel" cascade;`);

    this.addSql(`alter table if exists "droppvare" add column if not exists "eier_id" text null, add column if not exists "felles" boolean not null default false, add column if not exists "pluggstorrelse" text null;`);

    this.addSql(`alter table if exists "medbonde" add column if not exists "prosent" integer not null default 0;`);
  }

  override async down(): Promise<void> {
    this.addSql(`create table if not exists "droppandel" ("id" text not null, "bonde_id" text not null, "antall" integer not null, "vare_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "droppandel_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppandel_vare_id" ON "droppandel" ("vare_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppandel_deleted_at" ON "droppandel" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_droppandel_vare_id_bonde_id_unique" ON "droppandel" ("vare_id", "bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "droppandel" add constraint "droppandel_vare_id_foreign" foreign key ("vare_id") references "droppvare" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "droppvare" drop column if exists "eier_id", drop column if exists "felles", drop column if exists "pluggstorrelse";`);

    this.addSql(`alter table if exists "medbonde" drop column if exists "prosent";`);
  }

}
