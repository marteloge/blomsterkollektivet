import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221003430 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "droppsoknad" drop constraint if exists "droppsoknad_status_check";`);

    this.addSql(`alter table if exists "droppsoknad" add column if not exists "rettet_at" timestamptz null, add column if not exists "forrige" jsonb null;`);
    this.addSql(`alter table if exists "droppsoknad" add constraint "droppsoknad_status_check" check("status" in ('soknad', 'avvist', 'utkast', 'til_godkjenning', 'lagt_ut', 'rettes', 'trukket'));`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "droppsoknad" drop constraint if exists "droppsoknad_status_check";`);

    this.addSql(`alter table if exists "droppsoknad" drop column if exists "rettet_at", drop column if exists "forrige";`);

    this.addSql(`alter table if exists "droppsoknad" add constraint "droppsoknad_status_check" check("status" in ('soknad', 'avvist', 'utkast', 'til_godkjenning', 'lagt_ut'));`);
  }

}
