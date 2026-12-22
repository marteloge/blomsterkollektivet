import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221001636 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "pamelding" drop constraint if exists "pamelding_nokkel_unique";`);
    this.addSql(`create table if not exists "pamelding" ("id" text not null, "hendelse_id" text not null, "bonde_id" text not null, "dato" text not null, "navn" text not null, "epost" text not null, "telefon" text null, "antall" integer not null, "melding" text null, "status" text check ("status" in ('pameldt', 'avmeldt')) not null default 'pameldt', "avmeldt_at" timestamptz null, "avmeldt_av" text null, "nokkel" text not null, "sprak" text check ("sprak" in ('nb', 'sv', 'da', 'en')) not null default 'nb', "kunde_id" text null, "paminnelse_sendt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pamelding_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_pamelding_nokkel_unique" ON "pamelding" ("nokkel") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pamelding_deleted_at" ON "pamelding" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pamelding_hendelse_id_dato_status" ON "pamelding" ("hendelse_id", "dato", "status") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pamelding_bonde_id_dato" ON "pamelding" ("bonde_id", "dato") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pamelding_dato_status" ON "pamelding" ("dato", "status") WHERE paminnelse_sendt_at IS NULL AND deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "pamelding" cascade;`);
  }

}
