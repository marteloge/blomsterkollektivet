import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221001953 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "foresporsel_mottaker" drop constraint if exists "foresporsel_mottaker_foresporsel_id_bonde_id_unique";`);
    this.addSql(`create table if not exists "foresporsel" ("id" text not null, "anledning" text check ("anledning" in ('bryllup', 'fest', 'begravelse', 'konfirmasjon', 'bedrift', 'gave', 'selv', 'annet')) not null, "dato" text null, "fleksibel" boolean not null default false, "sted" text not null, "sted_navn" text null, "levering" text[] not null default '{}', "avstand" integer not null default 50, "produkter" text[] not null default '{}', "farger" text[] not null default '{}', "blomster" text[] not null default '{}', "budsjett" text check ("budsjett" in ('under_2000', 'fra_2000', 'fra_5000', 'fra_15000', 'over_50000', 'vet_ikke')) null, "tekst" text null, "usproytet" boolean not null default false, "navn" text not null, "epost" text not null, "telefon" text null, "nyhetsbrev" boolean not null default false, "land" text not null default 'NO', "sprak" text not null default 'nb', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "foresporsel_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_foresporsel_deleted_at" ON "foresporsel" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "foresporsel_mottaker" ("id" text not null, "bonde_id" text not null, "status" text check ("status" in ('sendt', 'lest', 'svart', 'avslatt')) not null default 'sendt', "lest_at" timestamptz null, "besvart_at" timestamptz null, "foresporsel_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "foresporsel_mottaker_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_foresporsel_mottaker_foresporsel_id" ON "foresporsel_mottaker" ("foresporsel_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_foresporsel_mottaker_deleted_at" ON "foresporsel_mottaker" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_foresporsel_mottaker_bonde_id" ON "foresporsel_mottaker" ("bonde_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_foresporsel_mottaker_foresporsel_id_bonde_id_unique" ON "foresporsel_mottaker" ("foresporsel_id", "bonde_id") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "foresporsel_mottaker" add constraint "foresporsel_mottaker_foresporsel_id_foreign" foreign key ("foresporsel_id") references "foresporsel" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "foresporsel_mottaker" drop constraint if exists "foresporsel_mottaker_foresporsel_id_foreign";`);

    this.addSql(`drop table if exists "foresporsel" cascade;`);

    this.addSql(`drop table if exists "foresporsel_mottaker" cascade;`);
  }

}
