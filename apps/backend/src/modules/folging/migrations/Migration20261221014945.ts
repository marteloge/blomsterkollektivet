import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221014945 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "kontokobling" drop constraint if exists "kontokobling_kunde_id_unique";`);
    this.addSql(`create table if not exists "kontokobling" ("id" text not null, "kunde_id" text not null, "epost" text not null, "sendt_at" timestamptz not null, "bekreftet_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "kontokobling_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_kontokobling_kunde_id_unique" ON "kontokobling" ("kunde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_kontokobling_deleted_at" ON "kontokobling" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "kontokobling" cascade;`);
  }

}
