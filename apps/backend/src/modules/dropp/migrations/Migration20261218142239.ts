import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261218142239 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "varsel" drop constraint if exists "varsel_epost_unique";`);
    this.addSql(`alter table if exists "rabattrinn" drop constraint if exists "rabattrinn_kampanjekode_unique";`);
    this.addSql(`alter table if exists "dropp" drop constraint if exists "dropp_handle_unique";`);
    this.addSql(`create table if not exists "dropp" ("id" text not null, "handle" text not null, "navn" text not null, "ingress" text not null, "toppbilde" text null, "toppbilde_fokus" text null, "toppbilde_speilet" boolean not null default false, "toppbilde_ki_generert" boolean not null default false, "status" text check ("status" in ('planlagt', 'kommer', 'apent', 'pakkes', 'sendt')) not null default 'planlagt', "apner_at" timestamptz null, "frist_at" timestamptz null, "sendes" text not null, "enhet" integer not null default 1, "frakt" numeric not null, "tagger" text[] not null default '{}', "levering" text[] not null default '{}', "raw_frakt" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "dropp_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_dropp_handle_unique" ON "dropp" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_dropp_deleted_at" ON "dropp" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "droppvare" ("id" text not null, "type" text check ("type" in ('sort', 'pakke')) not null, "rekkefolge" integer not null default 0, "med_i_rabatt" boolean not null default true, "dropp_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "droppvare_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppvare_dropp_id" ON "droppvare" ("dropp_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_droppvare_deleted_at" ON "droppvare" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "pakkeinnhold" ("id" text not null, "antall" integer not null, "pakke_id" text not null, "vare_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pakkeinnhold_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pakkeinnhold_pakke_id" ON "pakkeinnhold" ("pakke_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pakkeinnhold_vare_id" ON "pakkeinnhold" ("vare_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pakkeinnhold_deleted_at" ON "pakkeinnhold" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "rabattrinn" ("id" text not null, "fra" integer not null, "prosent" integer not null, "kampanjekode" text not null, "dropp_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "rabattrinn_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_rabattrinn_kampanjekode_unique" ON "rabattrinn" ("kampanjekode") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_rabattrinn_dropp_id" ON "rabattrinn" ("dropp_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_rabattrinn_deleted_at" ON "rabattrinn" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "varsel" ("id" text not null, "epost" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "varsel_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_varsel_epost_unique" ON "varsel" ("epost") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_varsel_deleted_at" ON "varsel" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "droppvare" add constraint "droppvare_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade;`);

    this.addSql(`alter table if exists "pakkeinnhold" add constraint "pakkeinnhold_pakke_id_foreign" foreign key ("pakke_id") references "droppvare" ("id") on update cascade;`);
    this.addSql(`alter table if exists "pakkeinnhold" add constraint "pakkeinnhold_vare_id_foreign" foreign key ("vare_id") references "droppvare" ("id") on update cascade;`);

    this.addSql(`alter table if exists "rabattrinn" add constraint "rabattrinn_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "droppvare" drop constraint if exists "droppvare_dropp_id_foreign";`);

    this.addSql(`alter table if exists "rabattrinn" drop constraint if exists "rabattrinn_dropp_id_foreign";`);

    this.addSql(`alter table if exists "pakkeinnhold" drop constraint if exists "pakkeinnhold_pakke_id_foreign";`);

    this.addSql(`alter table if exists "pakkeinnhold" drop constraint if exists "pakkeinnhold_vare_id_foreign";`);

    this.addSql(`drop table if exists "dropp" cascade;`);

    this.addSql(`drop table if exists "droppvare" cascade;`);

    this.addSql(`drop table if exists "pakkeinnhold" cascade;`);

    this.addSql(`drop table if exists "rabattrinn" cascade;`);

    this.addSql(`drop table if exists "varsel" cascade;`);
  }

}
