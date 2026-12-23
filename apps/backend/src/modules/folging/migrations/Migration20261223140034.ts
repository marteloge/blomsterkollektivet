import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261223140034 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "utsending" drop constraint if exists "utsending_type_check";`);

    this.addSql(`alter table if exists "utsending" add constraint "utsending_type_check" check("type" in ('velkommen', 'dropp_apnet', 'frist_snart', 'ny_hendelse', 'nyhetsbrev', 'sluttsalg'));`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "utsending" drop constraint if exists "utsending_type_check";`);

    this.addSql(`alter table if exists "utsending" add constraint "utsending_type_check" check("type" in ('velkommen', 'dropp_apnet', 'frist_snart', 'ny_hendelse', 'nyhetsbrev'));`);
  }

}
