import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261222004320 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "planlagt_brett" drop constraint if exists "planlagt_brett_dropp_id_epost_unique";`);
    this.addSql(`alter table if exists "planlagt_brett" drop constraint if exists "planlagt_brett_nokkel_unique";`);
    this.addSql(`create table if not exists "planlagt_brett" ("id" text not null, "dropp_id" text not null, "epost" text not null, "kunde_id" text null, "linjer" jsonb not null, "nokkel" text not null, "sprak" text not null default 'nb', "samtykke_at" timestamptz not null, "samtykke_kilde" text not null, "samtykke_tekst" text not null, "sendt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "planlagt_brett_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_planlagt_brett_nokkel_unique" ON "planlagt_brett" ("nokkel") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planlagt_brett_deleted_at" ON "planlagt_brett" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_planlagt_brett_dropp_id_epost_unique" ON "planlagt_brett" ("dropp_id", "epost") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planlagt_brett_dropp_id_sendt_at" ON "planlagt_brett" ("dropp_id", "sendt_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planlagt_brett_kunde_id" ON "planlagt_brett" ("kunde_id") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "planlagt_brett" cascade;`);
  }

}
