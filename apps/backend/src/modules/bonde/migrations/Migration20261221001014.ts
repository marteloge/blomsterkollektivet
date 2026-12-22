import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221001014 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "onske" drop constraint if exists "onske_bonde_id_funksjon_unique";`);
    this.addSql(`create table if not exists "onske" ("id" text not null, "bonde_id" text not null, "funksjon" text check ("funksjon" in ('selvplukk', 'kurs', 'aapen_hage', 'buketter', 'butikker')) not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "onske_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_onske_deleted_at" ON "onske" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_onske_bonde_id_funksjon_unique" ON "onske" ("bonde_id", "funksjon") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "onske" cascade;`);
  }

}
