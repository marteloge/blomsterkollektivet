import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261219151556 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "droppsoknad" ("id" text not null, "navn" text not null, "innhold" text not null, "sendes" text not null, "status" text check ("status" in ('soknad', 'avvist', 'utkast', 'til_godkjenning', 'lagt_ut')) not null default 'soknad', "merknad" text null, "utkast" jsonb null, "nokkel" text not null, "dropp_handle" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "droppsoknad_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppsoknad_deleted_at" ON "droppsoknad" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "droppsoknad" cascade;`);
  }

}
