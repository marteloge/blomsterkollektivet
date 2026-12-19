import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261219180951 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "droppsoknad" add column if not exists "sorter" jsonb null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "droppsoknad" drop column if exists "sorter";`);
  }

}
