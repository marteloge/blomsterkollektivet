import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221005626 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" drop constraint if exists "plantesort_status_check";`);

    this.addSql(`alter table if exists "plantesort" add column if not exists "rettet_at" timestamptz null, add column if not exists "forrige" jsonb null;`);
    this.addSql(`alter table if exists "plantesort" add constraint "plantesort_status_check" check("status" in ('foreslatt', 'godkjent', 'avvist', 'rettes'));`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "plantesort" drop constraint if exists "plantesort_status_check";`);

    this.addSql(`alter table if exists "plantesort" drop column if exists "rettet_at", drop column if exists "forrige";`);

    this.addSql(`alter table if exists "plantesort" add constraint "plantesort_status_check" check("status" in ('foreslatt', 'godkjent', 'avvist'));`);
  }

}
