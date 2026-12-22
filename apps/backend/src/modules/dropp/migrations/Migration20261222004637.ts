import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261222004637 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "medbonde" drop constraint if exists "medbonde_dropp_id_bonde_id_unique";`);
    this.addSql(`alter table if exists "droppandel" drop constraint if exists "droppandel_vare_id_bonde_id_unique";`);
    this.addSql(`create table if not exists "droppandel" ("id" text not null, "bonde_id" text not null, "antall" integer not null, "vare_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "droppandel_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppandel_vare_id" ON "droppandel" ("vare_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppandel_deleted_at" ON "droppandel" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_droppandel_vare_id_bonde_id_unique" ON "droppandel" ("vare_id", "bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "medbonde" ("id" text not null, "bonde_id" text not null, "dropp_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "medbonde_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_medbonde_dropp_id" ON "medbonde" ("dropp_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_medbonde_deleted_at" ON "medbonde" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_medbonde_dropp_id_bonde_id_unique" ON "medbonde" ("dropp_id", "bonde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_medbonde_bonde_id" ON "medbonde" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "droppandel" add constraint "droppandel_vare_id_foreign" foreign key ("vare_id") references "droppvare" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "medbonde" add constraint "medbonde_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "droppandel" cascade;`);

    this.addSql(`drop table if exists "medbonde" cascade;`);
  }

}
