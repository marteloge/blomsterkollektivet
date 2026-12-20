import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220003705 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "droppsoknad" add column if not exists "prising" text null, add column if not exists "sending" text null, add column if not exists "pakking" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "droppsoknad" drop column if exists "prising", drop column if exists "sending", drop column if exists "pakking";`);
  }

}
