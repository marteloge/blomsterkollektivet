import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261223130331 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" add column if not exists "stripe_konto" text null, add column if not exists "betaling_klar" boolean not null default false, add column if not exists "utbetaling_klar" boolean not null default false, add column if not exists "stripe_krav" jsonb null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop column if exists "stripe_konto", drop column if exists "betaling_klar", drop column if exists "utbetaling_klar", drop column if exists "stripe_krav";`);
  }

}
