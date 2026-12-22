import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221004005 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "venter_bekreftelse" drop constraint if exists "venter_bekreftelse_hendelse_id_unique";`);
    this.addSql(`alter table if exists "idempotens" drop constraint if exists "idempotens_nokkel_id_key_unique";`);
    this.addSql(`alter table if exists "api_nokkel" drop constraint if exists "api_nokkel_prefiks_unique";`);
    this.addSql(`create table if not exists "api_nokkel" ("id" text not null, "bonde_id" text not null, "navn" text not null, "prefiks" text not null, "hash" text not null, "tilganger" jsonb not null, "sist_brukt_at" timestamptz null, "opprettet_av" text not null, "tilbakekalt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "api_nokkel_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_api_nokkel_prefiks_unique" ON "api_nokkel" ("prefiks") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_api_nokkel_deleted_at" ON "api_nokkel" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_api_nokkel_bonde_id" ON "api_nokkel" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "endringslogg" ("id" text not null, "bonde_id" text not null, "kilde" text check ("kilde" in ('bakrommet', 'api', 'mcp')) not null, "nokkel_id" text null, "handling" text not null, "mal_type" text not null, "mal_id" text null, "for" jsonb null, "etter" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "endringslogg_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_endringslogg_deleted_at" ON "endringslogg" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_endringslogg_bonde_id_created_at" ON "endringslogg" ("bonde_id", "created_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "idempotens" ("id" text not null, "nokkel_id" text not null, "key" text not null, "foresporsel_hash" text not null, "status" integer null, "response" jsonb null, "expires" timestamptz not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "idempotens_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_idempotens_deleted_at" ON "idempotens" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_idempotens_nokkel_id_key_unique" ON "idempotens" ("nokkel_id", "key") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "venter_bekreftelse" ("id" text not null, "bonde_id" text not null, "hendelse_id" text not null, "nokkel_id" text not null, "bekreftet_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "venter_bekreftelse_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_venter_bekreftelse_hendelse_id_unique" ON "venter_bekreftelse" ("hendelse_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_venter_bekreftelse_deleted_at" ON "venter_bekreftelse" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_venter_bekreftelse_bonde_id" ON "venter_bekreftelse" ("bonde_id") WHERE bekreftet_at IS NULL AND deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "api_nokkel" cascade;`);

    this.addSql(`drop table if exists "endringslogg" cascade;`);

    this.addSql(`drop table if exists "idempotens" cascade;`);

    this.addSql(`drop table if exists "venter_bekreftelse" cascade;`);
  }

}
