import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261228101707 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "mottaker" add column if not exists "for_valg" jsonb null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "mottaker" drop column if exists "for_valg";`);
  }

}
