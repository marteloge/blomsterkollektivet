import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261229114128 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "droppvare" add column if not exists "enhet" integer null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "droppvare" drop column if exists "enhet";`);
  }

}
