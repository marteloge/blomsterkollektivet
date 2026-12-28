import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261228132817 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "dropp" add column if not exists "toppbilde_farge" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "dropp" drop column if exists "toppbilde_farge";`);
  }

}
