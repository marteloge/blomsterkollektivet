import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261222010618 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "dropp" add column if not exists "kjopere_varslet_at" timestamptz null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "dropp" drop column if exists "kjopere_varslet_at";`);
  }

}
