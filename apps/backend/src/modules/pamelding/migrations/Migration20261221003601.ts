import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221003601 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "pamelding" add column if not exists "avmeldt_grunn" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "pamelding" drop column if exists "avmeldt_grunn";`);
  }

}
