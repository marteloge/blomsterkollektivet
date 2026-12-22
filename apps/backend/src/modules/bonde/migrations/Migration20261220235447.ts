import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220235447 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" add column if not exists "tilbudstyper" text[] not null default '{plugger}';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop column if exists "tilbudstyper";`);
  }

}
