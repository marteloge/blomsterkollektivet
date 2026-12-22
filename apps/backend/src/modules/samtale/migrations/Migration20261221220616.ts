import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221220616 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "samtale" add column if not exists "lukket_av" text check ("lukket_av" in ('bonde', 'kunde', 'admin')) null;`);
    this.addSql(`alter table if exists "samtale" alter column "sist_melding_at" type timestamptz using ("sist_melding_at"::timestamptz);`);
    this.addSql(`alter table if exists "samtale" alter column "sist_melding_at" drop not null;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtale_created_at" ON "samtale" ("created_at") WHERE sist_melding_at IS NULL AND deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "IDX_samtale_created_at";`);
    this.addSql(`alter table if exists "samtale" drop column if exists "lukket_av";`);

    this.addSql(`alter table if exists "samtale" alter column "sist_melding_at" type timestamptz using ("sist_melding_at"::timestamptz);`);
    this.addSql(`alter table if exists "samtale" alter column "sist_melding_at" set not null;`);
  }

}
