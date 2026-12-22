import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221001917 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "postnummerpunkt" drop constraint if exists "postnummerpunkt_land_postnummer_unique";`);
    this.addSql(`alter table if exists "bondepunkt" drop constraint if exists "bondepunkt_bonde_id_unique";`);
    this.addSql(`create table if not exists "bondepunkt" ("id" text not null, "bonde_id" text not null, "lat" real not null, "lon" real not null, "presisjon" text check ("presisjon" in ('omrade', 'kommune', 'adresse')) not null, "kilde" text not null, "grunnlag" text not null, "oppdatert" timestamptz not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "bondepunkt_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_bondepunkt_deleted_at" ON "bondepunkt" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_bondepunkt_bonde_id_unique" ON "bondepunkt" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "postnummerpunkt" ("id" text not null, "land" text not null, "postnummer" text not null, "poststed" text null, "kommune" text null, "lat" real not null, "lon" real not null, "kilde" text not null, "oppdatert" timestamptz not null, "adresser" integer null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "postnummerpunkt_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_postnummerpunkt_deleted_at" ON "postnummerpunkt" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_postnummerpunkt_land_postnummer_unique" ON "postnummerpunkt" ("land", "postnummer") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "bondepunkt" cascade;`);

    this.addSql(`drop table if exists "postnummerpunkt" cascade;`);
  }

}
