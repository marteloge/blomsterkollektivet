import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221000620 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "mottaker" drop constraint if exists "mottaker_utsending_id_abonnent_id_unique";`);
    this.addSql(`alter table if exists "mottaker" drop constraint if exists "mottaker_nokkel_unique";`);
    this.addSql(`alter table if exists "utsending" drop constraint if exists "utsending_type_kilde_type_kilde_id_unique";`);
    this.addSql(`alter table if exists "folging" drop constraint if exists "folging_abonnent_id_mal_type_unique";`);
    this.addSql(`alter table if exists "folging" drop constraint if exists "folging_abonnent_id_mal_type_mal_id_unique";`);
    this.addSql(`alter table if exists "abonnent" drop constraint if exists "abonnent_epost_unique";`);
    this.addSql(`create table if not exists "abonnent" ("id" text not null, "epost" text not null, "hvem" text check ("hvem" in ('jobb', 'hobby')) null, "onske" text null, "takt" text check ("takt" in ('straks', 'uke')) not null default 'straks', "sprak" text check ("sprak" in ('nb', 'sv', 'da', 'en')) not null default 'nb', "stoppet_at" timestamptz null, "pause_til" timestamptz null, "sperret_at" timestamptz null, "sperregrunn" text check ("sperregrunn" in ('finnes_ikke', 'soppel', 'aldri_bedt')) null, "hemmelighet" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "abonnent_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_abonnent_epost_unique" ON "abonnent" ("epost") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_abonnent_deleted_at" ON "abonnent" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "folging" ("id" text not null, "mal_type" text check ("mal_type" in ('bonde', 'slekt', 'sort', 'nyhetsbrev')) not null, "mal_id" text null, "valg" text[] not null default '{}', "kilde" text null, "avsluttet_at" timestamptz null, "abonnent_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "folging_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_folging_abonnent_id" ON "folging" ("abonnent_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_folging_deleted_at" ON "folging" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_folging_abonnent_id_mal_type_mal_id_unique" ON "folging" ("abonnent_id", "mal_type", "mal_id") WHERE mal_id IS NOT NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_folging_abonnent_id_mal_type_unique" ON "folging" ("abonnent_id", "mal_type") WHERE mal_id IS NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_folging_mal_type_mal_id" ON "folging" ("mal_type", "mal_id") WHERE avsluttet_at IS NULL AND deleted_at IS NULL;`);

    this.addSql(`create table if not exists "samtykke" ("id" text not null, "ja" boolean not null, "tekst" text not null, "kilde" text not null, "grunn" text null, "abonnent_id" text not null, "folging_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "samtykke_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtykke_abonnent_id" ON "samtykke" ("abonnent_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtykke_folging_id" ON "samtykke" ("folging_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtykke_deleted_at" ON "samtykke" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "utsending" ("id" text not null, "type" text check ("type" in ('velkommen', 'dropp_apnet', 'frist_snart', 'ny_hendelse', 'nyhetsbrev')) not null, "kilde_type" text not null, "kilde_id" text not null, "bonde_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "utsending_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_utsending_deleted_at" ON "utsending" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_utsending_type_kilde_type_kilde_id_unique" ON "utsending" ("type", "kilde_type", "kilde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_utsending_bonde_id" ON "utsending" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "mottaker" ("id" text not null, "grunn" jsonb not null, "folging_id" text null, "bonde_id" text null, "status" text check ("status" in ('venter', 'samlet', 'sendt', 'hoppet_over', 'feilet')) not null default 'venter', "planlagt_at" timestamptz not null, "sendt_at" timestamptz null, "resend_id" text null, "forsok" integer not null default 0, "merknad" text null, "nokkel" text not null, "utsending_id" text not null, "abonnent_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "mottaker_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_mottaker_nokkel_unique" ON "mottaker" ("nokkel") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_mottaker_utsending_id" ON "mottaker" ("utsending_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_mottaker_abonnent_id" ON "mottaker" ("abonnent_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_mottaker_deleted_at" ON "mottaker" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_mottaker_utsending_id_abonnent_id_unique" ON "mottaker" ("utsending_id", "abonnent_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_mottaker_status_planlagt_at" ON "mottaker" ("status", "planlagt_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_mottaker_abonnent_id_bonde_id_sendt_at" ON "mottaker" ("abonnent_id", "bonde_id", "sendt_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "folging" add constraint "folging_abonnent_id_foreign" foreign key ("abonnent_id") references "abonnent" ("id") on update cascade;`);

    this.addSql(`alter table if exists "samtykke" add constraint "samtykke_abonnent_id_foreign" foreign key ("abonnent_id") references "abonnent" ("id") on update cascade;`);
    this.addSql(`alter table if exists "samtykke" add constraint "samtykke_folging_id_foreign" foreign key ("folging_id") references "folging" ("id") on update cascade on delete set null;`);

    this.addSql(`alter table if exists "mottaker" add constraint "mottaker_utsending_id_foreign" foreign key ("utsending_id") references "utsending" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table if exists "mottaker" add constraint "mottaker_abonnent_id_foreign" foreign key ("abonnent_id") references "abonnent" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "folging" drop constraint if exists "folging_abonnent_id_foreign";`);

    this.addSql(`alter table if exists "samtykke" drop constraint if exists "samtykke_abonnent_id_foreign";`);

    this.addSql(`alter table if exists "mottaker" drop constraint if exists "mottaker_abonnent_id_foreign";`);

    this.addSql(`alter table if exists "samtykke" drop constraint if exists "samtykke_folging_id_foreign";`);

    this.addSql(`alter table if exists "mottaker" drop constraint if exists "mottaker_utsending_id_foreign";`);

    this.addSql(`drop table if exists "abonnent" cascade;`);

    this.addSql(`drop table if exists "folging" cascade;`);

    this.addSql(`drop table if exists "samtykke" cascade;`);

    this.addSql(`drop table if exists "utsending" cascade;`);

    this.addSql(`drop table if exists "mottaker" cascade;`);
  }

}
