import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221011123 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "vurdering_svar" drop constraint if exists "vurdering_svar_vurdering_id_unique";`);
    this.addSql(`alter table if exists "vurdering_snitt" drop constraint if exists "vurdering_snitt_gjelder_type_gjelder_id_unique";`);
    this.addSql(`alter table if exists "vurdering_invitasjon" drop constraint if exists "vurdering_invitasjon_kilde_type_kilde_id_runde_unique";`);
    this.addSql(`alter table if exists "vurdering_avmelding" drop constraint if exists "vurdering_avmelding_epost_unique";`);
    this.addSql(`alter table if exists "vurdering" drop constraint if exists "vurdering_invitasjon_id_gjelder_type_gjelder_id_unique";`);
    this.addSql(`create table if not exists "vurdering" ("id" text not null, "invitasjon_id" text not null, "bonde_id" text not null, "kilde_type" text check ("kilde_type" in ('ordre', 'pamelding')) not null, "kilde_id" text not null, "kildenavn" text not null, "kildemaned" text null, "gjelder_type" text check ("gjelder_type" in ('bonde', 'sort', 'kurs', 'hendelse')) not null, "gjelder_id" text not null, "gjelder_navn" text not null, "aspekter" text[] not null default '{}', "stjerner" integer not null, "syn" text check ("syn" in ('side', 'bonde', 'begge')) not null, "tekst_offentlig" text null, "tekst_privat" text null, "bilder" text[] not null default '{}', "visningsnavn" text not null, "sprak" text check ("sprak" in ('nb', 'sv', 'da', 'en')) not null default 'nb', "status" text check ("status" in ('synlig', 'meldt', 'fjernet')) not null default 'synlig', "fjernet_grunn" text null, "fjernet_at" timestamptz null, "endret_at" timestamptz null, "lest_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vurdering_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_deleted_at" ON "vurdering" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vurdering_invitasjon_id_gjelder_type_gjelder_id_unique" ON "vurdering" ("invitasjon_id", "gjelder_type", "gjelder_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_bonde_id_status" ON "vurdering" ("bonde_id", "status") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_gjelder_type_gjelder_id_status" ON "vurdering" ("gjelder_type", "gjelder_id", "status") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "vurdering_avmelding" ("id" text not null, "epost" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vurdering_avmelding_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vurdering_avmelding_epost_unique" ON "vurdering_avmelding" ("epost") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_avmelding_deleted_at" ON "vurdering_avmelding" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "vurdering_invitasjon" ("id" text not null, "kilde_type" text check ("kilde_type" in ('ordre', 'pamelding')) not null, "kilde_id" text not null, "bonde_id" text not null, "runde" text check ("runde" in ('pakke', 'blomstring', 'kurs', 'hendelse')) not null, "epost" text not null, "kunde_id" text null, "fornavn" text null, "sted" text null, "sprak" text check ("sprak" in ('nb', 'sv', 'da', 'en')) not null default 'nb', "kildenavn" text not null, "kildemaned" text null, "sendes_at" timestamptz not null, "sendt_at" timestamptz null, "utloper_at" timestamptz null, "svart_at" timestamptz null, "bilder" text[] not null default '{}', "framkomst" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vurdering_invitasjon_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_invitasjon_deleted_at" ON "vurdering_invitasjon" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vurdering_invitasjon_kilde_type_kilde_id_runde_unique" ON "vurdering_invitasjon" ("kilde_type", "kilde_id", "runde") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_invitasjon_sendes_at" ON "vurdering_invitasjon" ("sendes_at") WHERE sendt_at IS NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_invitasjon_bonde_id" ON "vurdering_invitasjon" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "vurdering_melding" ("id" text not null, "vurdering_id" text not null, "bonde_id" text not null, "grunn" text check ("grunn" in ('personlig', 'hets', 'ikkekjop', 'annet')) not null, "tekst" text null, "status" text check ("status" in ('apen', 'fjernet', 'beholdt')) not null default 'apen', "behandlet_at" timestamptz null, "behandlet_grunn" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vurdering_melding_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_melding_deleted_at" ON "vurdering_melding" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_melding_status" ON "vurdering_melding" ("status") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_melding_vurdering_id" ON "vurdering_melding" ("vurdering_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "vurdering_snitt" ("id" text not null, "gjelder_type" text check ("gjelder_type" in ('bonde', 'sort')) not null, "gjelder_id" text not null, "antall" integer not null default 0, "sum" integer not null default 0, "fordeling" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vurdering_snitt_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_snitt_deleted_at" ON "vurdering_snitt" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vurdering_snitt_gjelder_type_gjelder_id_unique" ON "vurdering_snitt" ("gjelder_type", "gjelder_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "vurdering_svar" ("id" text not null, "vurdering_id" text not null, "offentlig" boolean not null, "tekst" text not null, "endret_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vurdering_svar_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_svar_deleted_at" ON "vurdering_svar" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vurdering_svar_vurdering_id_unique" ON "vurdering_svar" ("vurdering_id") WHERE offentlig = true AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vurdering_svar_vurdering_id_offentlig" ON "vurdering_svar" ("vurdering_id", "offentlig") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "vurdering" cascade;`);

    this.addSql(`drop table if exists "vurdering_avmelding" cascade;`);

    this.addSql(`drop table if exists "vurdering_invitasjon" cascade;`);

    this.addSql(`drop table if exists "vurdering_melding" cascade;`);

    this.addSql(`drop table if exists "vurdering_snitt" cascade;`);

    this.addSql(`drop table if exists "vurdering_svar" cascade;`);
  }

}
