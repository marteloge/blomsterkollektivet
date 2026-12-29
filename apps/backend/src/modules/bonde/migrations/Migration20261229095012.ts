import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261229095012 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "abonnement" add column if not exists "uten_andel" boolean not null default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "abonnement" drop column if exists "uten_andel";`);
  }

}
