import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220234344 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bondeside" drop constraint if exists "bondeside_bonde_id_unique";`);
    this.addSql(`create table if not exists "bondeside" ("id" text not null, "bonde_id" text not null, "deler" jsonb not null, "utseende" jsonb not null, "topp" jsonb not null, "tilbud" jsonb not null, "blomstene" jsonb not null, "sesongen" jsonb not null, "om" jsonb not null, "besok" jsonb not null, "kontakt" jsonb not null, "sporsmal" jsonb not null, "utkast" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "bondeside_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_bondeside_bonde_id_unique" ON "bondeside" ("bonde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_bondeside_deleted_at" ON "bondeside" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "gardsbilde" ("id" text not null, "bonde_id" text not null, "fil" text not null, "album" text not null, "tekst" text null, "fokus" text null, "rekkefolge" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "gardsbilde_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_gardsbilde_deleted_at" ON "gardsbilde" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_gardsbilde_bonde_id" ON "gardsbilde" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "hendelse" ("id" text not null, "bonde_id" text not null, "type" text check ("type" in ('kurs', 'aapen_hage', 'selvplukk', 'marked', 'annet')) not null, "tittel" text not null, "tekst" text null, "dato" text not null, "fra" text null, "til" text null, "gjentas" text check ("gjentas" in ('nei', 'uke', 'maned')) not null default 'nei', "gjentas_til" text null, "sted" text check ("sted" in ('hagen', 'annet')) not null default 'hagen', "sted_tekst" text null, "pris" text null, "plasser" integer null, "pamelding" text check ("pamelding" in ('ingen', 'lenke', 'her')) not null default 'ingen', "lenke" text null, "bilde" text null, "bilde_fokus" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "hendelse_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_hendelse_deleted_at" ON "hendelse" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_hendelse_bonde_id_dato" ON "hendelse" ("bonde_id", "dato") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "bondeside" cascade;`);

    this.addSql(`drop table if exists "gardsbilde" cascade;`);

    this.addSql(`drop table if exists "hendelse" cascade;`);
  }

}
