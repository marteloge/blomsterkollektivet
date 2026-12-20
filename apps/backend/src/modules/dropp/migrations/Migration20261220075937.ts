import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220075937 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "varsel" add column if not exists "hvem" text check ("hvem" in ('jobb', 'hobby')) null, add column if not exists "onske" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "varsel" drop column if exists "hvem", drop column if exists "onske";`);
  }

}
