import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221002953 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "webhookhendelse" ("id" text not null, "type" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "webhookhendelse_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_webhookhendelse_deleted_at" ON "webhookhendelse" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "webhookhendelse" cascade;`);
  }

}
