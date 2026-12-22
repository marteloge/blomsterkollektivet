import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221005714 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "oauth_token" drop constraint if exists "oauth_token_hash_unique";`);
    this.addSql(`alter table if exists "oauth_kode" drop constraint if exists "oauth_kode_hash_unique";`);
    this.addSql(`alter table if exists "oauth_klient" drop constraint if exists "oauth_klient_client_id_unique";`);
    this.addSql(`create table if not exists "oauth_foresporsel" ("id" text not null, "klient_id" text not null, "redirect_uri" text not null, "state" text null, "code_challenge" text not null, "resource" text not null, "tilganger" jsonb not null, "expires" timestamptz not null, "brukt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "oauth_foresporsel_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_foresporsel_deleted_at" ON "oauth_foresporsel" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "oauth_klient" ("id" text not null, "client_id" text not null, "type" text check ("type" in ('dcr', 'cimd')) not null, "navn" text not null, "redirect_uris" jsonb not null, "klient_uri" text null, "auth_metode" text check ("auth_metode" in ('none', 'client_secret_post', 'client_secret_basic')) not null, "secret_hash" text null, "gyldig_til" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "oauth_klient_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_oauth_klient_client_id_unique" ON "oauth_klient" ("client_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_klient_deleted_at" ON "oauth_klient" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_klient_type_created_at" ON "oauth_klient" ("type", "created_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "oauth_kode" ("id" text not null, "hash" text not null, "tilkobling_id" text not null, "klient_id" text not null, "redirect_uri" text not null, "code_challenge" text not null, "resource" text not null, "tilganger" jsonb not null, "expires" timestamptz not null, "brukt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "oauth_kode_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_oauth_kode_hash_unique" ON "oauth_kode" ("hash") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_kode_deleted_at" ON "oauth_kode" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "oauth_tilkobling" ("id" text not null, "bonde_id" text not null, "kunde_id" text not null, "klient_id" text not null, "klientnavn" text not null, "redirect_vert" text not null, "tilganger" jsonb not null, "sist_brukt_at" timestamptz null, "tilbakekalt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "oauth_tilkobling_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_tilkobling_deleted_at" ON "oauth_tilkobling" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_tilkobling_bonde_id" ON "oauth_tilkobling" ("bonde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_tilkobling_bonde_id_klient_id" ON "oauth_tilkobling" ("bonde_id", "klient_id") WHERE tilbakekalt_at IS NULL AND deleted_at IS NULL;`);

    this.addSql(`create table if not exists "oauth_token" ("id" text not null, "hash" text not null, "type" text check ("type" in ('tilgang', 'fornying')) not null, "tilkobling_id" text not null, "klient_id" text not null, "familie" text not null, "resource" text not null, "tilganger" jsonb not null, "expires" timestamptz not null, "brukt_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "oauth_token_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_oauth_token_hash_unique" ON "oauth_token" ("hash") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_token_deleted_at" ON "oauth_token" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_token_tilkobling_id" ON "oauth_token" ("tilkobling_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_oauth_token_familie" ON "oauth_token" ("familie") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "oauth_foresporsel" cascade;`);

    this.addSql(`drop table if exists "oauth_klient" cascade;`);

    this.addSql(`drop table if exists "oauth_kode" cascade;`);

    this.addSql(`drop table if exists "oauth_tilkobling" cascade;`);

    this.addSql(`drop table if exists "oauth_token" cascade;`);
  }

}
