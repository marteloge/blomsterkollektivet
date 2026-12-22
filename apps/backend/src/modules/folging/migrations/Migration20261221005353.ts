import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221005353 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "mottaker" add column if not exists "avmeldt_at" timestamptz null, add column if not exists "etter_valg" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "mottaker" drop column if exists "avmeldt_at", drop column if exists "etter_valg";`);
  }

}
