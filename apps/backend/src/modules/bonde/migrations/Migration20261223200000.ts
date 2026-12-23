import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261223200000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" add column if not exists "mva_registrert" boolean not null default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop column if exists "mva_registrert";`);
  }

}
