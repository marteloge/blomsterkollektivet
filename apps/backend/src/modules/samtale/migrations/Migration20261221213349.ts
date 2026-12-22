import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221213349 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "samtale" drop constraint if exists "samtale_bonde_id_type_kontekst_id_unique";`);
    this.addSql(`alter table if exists "samtale" drop constraint if exists "samtale_nokkel_unique";`);
    this.addSql(`create table if not exists "samtale" ("id" text not null, "bonde_id" text not null, "type" text check ("type" in ('ordre', 'foresporsel', 'pamelding', 'kontakt', 'vurdering')) not null, "kontekst_id" text null, "emne" text not null, "kunde_customer_id" text null, "kunde_epost" text not null, "kunde_navn" text not null, "kunde_sprak" text check ("kunde_sprak" in ('nb', 'sv', 'da', 'en')) not null default 'nb', "kunde_telefon" text null, "nokkel" text not null, "status" text check ("status" in ('apen', 'lukket')) not null default 'apen', "meldt_at" timestamptz null, "meldt_av" text check ("meldt_av" in ('bonde', 'kunde')) null, "meldt_grunn" text null, "sist_melding_at" timestamptz not null, "ulest_bonde" integer not null default 0, "ulest_kunde" integer not null default 0, "varslet_bonde_at" timestamptz null, "varslet_kunde_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "samtale_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_samtale_nokkel_unique" ON "samtale" ("nokkel") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtale_deleted_at" ON "samtale" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_samtale_bonde_id_type_kontekst_id_unique" ON "samtale" ("bonde_id", "type", "kontekst_id") WHERE kontekst_id IS NOT NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtale_bonde_id_sist_melding_at" ON "samtale" ("bonde_id", "sist_melding_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtale_kunde_customer_id" ON "samtale" ("kunde_customer_id") WHERE kunde_customer_id IS NOT NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtale_meldt_at" ON "samtale" ("meldt_at") WHERE meldt_at IS NOT NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_samtale_sist_melding_at" ON "samtale" ("sist_melding_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "melding" ("id" text not null, "fra" text check ("fra" in ('bonde', 'kunde', 'system')) not null, "tekst" text null, "system_nokkel" text null, "system_verdier" jsonb null, "samtale_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "melding_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_melding_samtale_id" ON "melding" ("samtale_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_melding_deleted_at" ON "melding" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_melding_samtale_id_created_at" ON "melding" ("samtale_id", "created_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "melding" add constraint "melding_samtale_id_foreign" foreign key ("samtale_id") references "samtale" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "melding" drop constraint if exists "melding_samtale_id_foreign";`);

    this.addSql(`drop table if exists "samtale" cascade;`);

    this.addSql(`drop table if exists "melding" cascade;`);
  }

}
