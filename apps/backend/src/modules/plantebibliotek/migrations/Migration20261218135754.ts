import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261218135754 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" drop constraint if exists "plantesort_art_id_handle_unique";`);
    this.addSql(`alter table if exists "planteserie" drop constraint if exists "planteserie_handle_unique";`);
    this.addSql(`alter table if exists "planteart" drop constraint if exists "planteart_handle_unique";`);
    this.addSql(`create table if not exists "planteart" ("id" text not null, "handle" text not null, "latinsk_navn" text not null, "norsk_navn" text null, "andre_navn" text[] not null default '{}', "slekt" text not null, "familie" text null, "levetid" text check ("levetid" in ('ettarig', 'toarig', 'flerarig')) not null, "bruk" text[] not null default '{}', "lys" text[] not null default '{}', "hoyde_cm_min" integer null, "hoyde_cm_max" integer null, "planteavstand_cm" integer null, "blomstring_fra" integer null, "blomstring_til" integer null, "herdighet" text null, "omtale" text null, "dyrkerad" text null, "status" text check ("status" in ('foreslatt', 'godkjent', 'avvist')) not null default 'foreslatt', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "planteart_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_planteart_handle_unique" ON "planteart" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteart_slekt" ON "planteart" ("slekt") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteart_deleted_at" ON "planteart" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "planteserie" ("id" text not null, "handle" text not null, "navn" text not null, "omtale" text null, "foredler" text null, "art_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "planteserie_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_planteserie_handle_unique" ON "planteserie" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteserie_art_id" ON "planteserie" ("art_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteserie_deleted_at" ON "planteserie" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "plantesort" ("id" text not null, "handle" text not null, "navn" text not null, "fullt_navn" text not null, "andre_navn" text[] not null default '{}', "farge" text null, "fargegrupper" text[] not null default '{}', "blomst_cm_min" integer null, "blomst_cm_max" integer null, "hoyde_cm_min" integer null, "hoyde_cm_max" integer null, "egenskaper" text[] not null default '{}', "omtale" text null, "status" text check ("status" in ('foreslatt', 'godkjent', 'avvist')) not null default 'foreslatt', "art_id" text not null, "serie_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "plantesort_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_plantesort_art_id" ON "plantesort" ("art_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_plantesort_serie_id" ON "plantesort" ("serie_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_plantesort_deleted_at" ON "plantesort" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_plantesort_art_id_handle_unique" ON "plantesort" ("art_id", "handle") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "plantebilde" ("id" text not null, "url" text not null, "rolle" text check ("rolle" in ('portrett', 'stilker', 'plante', 'bukett', 'plugg', 'annet')) not null, "alt" text null, "kreditering" text null, "kilde" text null, "rettighet" text check ("rettighet" in ('eget', 'tillatelse', 'uavklart')) not null default 'uavklart', "ki_generert" boolean not null default false, "rekkefolge" integer not null default 0, "status" text check ("status" in ('foreslatt', 'godkjent', 'avvist')) not null default 'godkjent', "sort_id" text null, "art_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "plantebilde_pkey" primary key ("id"), constraint plantebilde_horer_til check (sort_id IS NOT NULL OR art_id IS NOT NULL));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_plantebilde_sort_id" ON "plantebilde" ("sort_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_plantebilde_art_id" ON "plantebilde" ("art_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_plantebilde_deleted_at" ON "plantebilde" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "planteserie" add constraint "planteserie_art_id_foreign" foreign key ("art_id") references "planteart" ("id") on update cascade;`);

    this.addSql(`alter table if exists "plantesort" add constraint "plantesort_art_id_foreign" foreign key ("art_id") references "planteart" ("id") on update cascade;`);
    this.addSql(`alter table if exists "plantesort" add constraint "plantesort_serie_id_foreign" foreign key ("serie_id") references "planteserie" ("id") on update cascade on delete set null;`);

    this.addSql(`alter table if exists "plantebilde" add constraint "plantebilde_sort_id_foreign" foreign key ("sort_id") references "plantesort" ("id") on update cascade on delete set null;`);
    this.addSql(`alter table if exists "plantebilde" add constraint "plantebilde_art_id_foreign" foreign key ("art_id") references "planteart" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "planteserie" drop constraint if exists "planteserie_art_id_foreign";`);

    this.addSql(`alter table if exists "plantesort" drop constraint if exists "plantesort_art_id_foreign";`);

    this.addSql(`alter table if exists "plantebilde" drop constraint if exists "plantebilde_art_id_foreign";`);

    this.addSql(`alter table if exists "plantesort" drop constraint if exists "plantesort_serie_id_foreign";`);

    this.addSql(`alter table if exists "plantebilde" drop constraint if exists "plantebilde_sort_id_foreign";`);

    this.addSql(`drop table if exists "planteart" cascade;`);

    this.addSql(`drop table if exists "planteserie" cascade;`);

    this.addSql(`drop table if exists "plantesort" cascade;`);

    this.addSql(`drop table if exists "plantebilde" cascade;`);
  }

}
