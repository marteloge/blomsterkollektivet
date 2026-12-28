import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261228225054 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "hentested" drop constraint if exists "hentested_dropp_id_bonde_id_unique";`);
    this.addSql(`create table if not exists "hentested" ("id" text not null, "bonde_id" text not null, "navn" text not null, "adresse" text not null, "postnummer" text not null, "poststed" text not null, "merknad" text null, "aktiv" boolean not null default true, "dropp_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "hentested_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_hentested_dropp_id" ON "hentested" ("dropp_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_hentested_deleted_at" ON "hentested" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_hentested_dropp_id_bonde_id_unique" ON "hentested" ("dropp_id", "bonde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_hentested_bonde_id" ON "hentested" ("bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "hentested" add constraint "hentested_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "hentested" cascade;`);
  }

}
