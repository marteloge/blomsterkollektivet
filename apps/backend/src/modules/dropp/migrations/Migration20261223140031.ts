import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261223140031 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "rabattkode" add column if not exists "sendt_kjopere_at" timestamptz null, add column if not exists "sendt_kjopere" integer null, add column if not exists "sendt_folgere_at" timestamptz null, add column if not exists "sendt_folgere" integer null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "rabattkode" drop column if exists "sendt_kjopere_at", drop column if exists "sendt_kjopere", drop column if exists "sendt_folgere_at", drop column if exists "sendt_folgere";`);
  }

}
