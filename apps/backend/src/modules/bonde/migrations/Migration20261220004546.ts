import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220004546 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" add column if not exists "facebook" text null, add column if not exists "nettside" text null, add column if not exists "epost" text null, add column if not exists "telefon" text null, add column if not exists "firmanavn" text null, add column if not exists "orgnr" text null, add column if not exists "adresse" text null, add column if not exists "postnummer" text null, add column if not exists "poststed" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop column if exists "facebook", drop column if exists "nettside", drop column if exists "epost", drop column if exists "telefon", drop column if exists "firmanavn", drop column if exists "orgnr", drop column if exists "adresse", drop column if exists "postnummer", drop column if exists "poststed";`);
  }

}
