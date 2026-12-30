import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261230145352 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" add column if not exists "nyanser" text[] not null default '{}';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" drop column if exists "nyanser";`);
  }

}
