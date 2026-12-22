import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261220235952 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "abonnement" drop constraint if exists "abonnement_bonde_id_unique";`);
    this.addSql(`create table if not exists "abonnement" ("id" text not null, "bonde_id" text not null, "niva" text check ("niva" in ('gratis', 'pro', 'premium')) not null default 'gratis', "provetid_til" timestamptz null, "gyldig_til" timestamptz null, "prove_startet" timestamptz null, "andel_dropp" integer not null default 4, "andel_plass" integer not null default 4, "fast_avgift_dropp" integer not null default 200, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "abonnement_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_abonnement_bonde_id_unique" ON "abonnement" ("bonde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_abonnement_deleted_at" ON "abonnement" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "abonnement" cascade;`);
  }

}
