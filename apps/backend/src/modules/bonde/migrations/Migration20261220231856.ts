import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220231856 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" add column if not exists "land" text not null default 'NO', add column if not exists "sprak" text not null default 'nb';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop column if exists "land", drop column if exists "sprak";`);
  }

}
