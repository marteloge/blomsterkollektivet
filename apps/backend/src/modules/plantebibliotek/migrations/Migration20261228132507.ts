import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261228132507 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "planteart" add column if not exists "kulde" text check ("kulde" in ('hardfor', 'halvhardfor', 'varmekjaer')) null, add column if not exists "vaseliv_dager_min" integer null, add column if not exists "vaseliv_dager_max" integer null;`);

    this.addSql(`alter table if exists "plantebilde" add column if not exists "frilagt" boolean null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "planteart" drop column if exists "kulde", drop column if exists "vaseliv_dager_min", drop column if exists "vaseliv_dager_max";`);

    this.addSql(`alter table if exists "plantebilde" drop column if exists "frilagt";`);
  }

}
