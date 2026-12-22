import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220231855 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "planteart" rename column "norsk_navn" to "navn";`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "planteart" rename column "navn" to "norsk_navn";`);
  }

}
