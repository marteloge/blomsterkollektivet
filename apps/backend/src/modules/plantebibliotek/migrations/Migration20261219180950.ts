import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261219180950 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" add column if not exists "merknad" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" drop column if exists "merknad";`);
  }

}
