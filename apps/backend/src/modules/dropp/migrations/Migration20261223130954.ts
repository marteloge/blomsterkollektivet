import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261223130954 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "rabattkode" drop constraint if exists "rabattkode_dropp_id_unique";`);
    this.addSql(`alter table if exists "rabattkode" drop constraint if exists "rabattkode_kode_unique";`);
    this.addSql(`create table if not exists "rabattkode" ("id" text not null, "kode" text not null, "prosent" integer not null, "hvem" text check ("hvem" in ('alle', 'kjopere')) not null default 'alle', "stoppet_at" timestamptz null, "dropp_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "rabattkode_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_rabattkode_kode_unique" ON "rabattkode" ("kode") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_rabattkode_dropp_id" ON "rabattkode" ("dropp_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_rabattkode_deleted_at" ON "rabattkode" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_rabattkode_dropp_id_unique" ON "rabattkode" ("dropp_id") WHERE stoppet_at IS NULL AND deleted_at IS NULL;`);

    this.addSql(`alter table if exists "rabattkode" add constraint "rabattkode_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "dropp" add column if not exists "stenger_at" timestamptz null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "rabattkode" cascade;`);

    this.addSql(`alter table if exists "dropp" drop column if exists "stenger_at";`);
  }

}
