import { Migration } from "@medusajs/framework/mikro-orm/migrations";

// Rekkefølgen er rettet for hånd etter `medusa db:generate`. Den genererte utgaven fjernet tekstkolonnen «slekt»
// før den la til «slekt_id» som påkrevd, og det feiler når det finnes arter fra før. Her lages én slekt per
// slektsnavn som står på artene, artene pekes dit, og først da blir kolonnen påkrevd og den gamle fjernet.
export class Migration20261219195444 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "planteslekt" drop constraint if exists "planteslekt_latinsk_navn_unique";`);
    this.addSql(`alter table if exists "planteslekt" drop constraint if exists "planteslekt_handle_unique";`);
    this.addSql(`create table if not exists "planteslekt" ("id" text not null, "handle" text not null, "navn" text not null, "latinsk_navn" text not null, "andre_navn" text[] not null default '{}', "omtale" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "planteslekt_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_planteslekt_handle_unique" ON "planteslekt" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_planteslekt_latinsk_navn_unique" ON "planteslekt" ("latinsk_navn") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteslekt_deleted_at" ON "planteslekt" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "planteart" add column if not exists "slekt_id" text null;`);
    this.addSql(`insert into "planteslekt" ("id", "handle", "navn", "latinsk_navn") select 'pslekt_' || upper(replace(gen_random_uuid()::text, '-', '')), trim(both '-' from regexp_replace(lower(s."slekt"), '[^a-z0-9]+', '-', 'g')), s."slekt", s."slekt" from (select distinct "slekt" from "planteart") s;`);
    this.addSql(`update "planteart" set "slekt_id" = (select "id" from "planteslekt" where "planteslekt"."latinsk_navn" = "planteart"."slekt");`);
    this.addSql(`alter table if exists "planteart" alter column "slekt_id" set not null;`);
    this.addSql(`alter table if exists "planteart" add constraint "planteart_slekt_id_foreign" foreign key ("slekt_id") references "planteslekt" ("id") on update cascade;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteart_slekt_id" ON "planteart" ("slekt_id") WHERE deleted_at IS NULL;`);

    this.addSql(`drop index if exists "IDX_planteart_slekt";`);
    this.addSql(`alter table if exists "planteart" drop column if exists "slekt";`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "planteart" add column if not exists "slekt" text null;`);
    this.addSql(`update "planteart" set "slekt" = (select "latinsk_navn" from "planteslekt" where "planteslekt"."id" = "planteart"."slekt_id");`);
    this.addSql(`alter table if exists "planteart" alter column "slekt" set not null;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_planteart_slekt" ON "planteart" ("slekt") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "planteart" drop constraint if exists "planteart_slekt_id_foreign";`);
    this.addSql(`drop index if exists "IDX_planteart_slekt_id";`);
    this.addSql(`alter table if exists "planteart" drop column if exists "slekt_id";`);

    this.addSql(`drop table if exists "planteslekt" cascade;`);
  }

}
