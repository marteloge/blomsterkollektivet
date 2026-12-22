import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261221001954 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "bonde" add column if not exists "foresporsler" boolean not null default true, add column if not exists "anledninger" text[] not null default '{}', add column if not exists "produkter" text[] not null default '{}', add column if not exists "henting" boolean not null default true, add column if not exists "leveringsradius_km" integer not null default 0, add column if not exists "sender_med_posten" text check ("sender_med_posten" in ('nei', 'plugger', 'ja')) not null default 'plugger', add column if not exists "sproyter" text check ("sproyter" in ('nei', 'delvis', 'ja')) null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "bonde" drop column if exists "foresporsler", drop column if exists "anledninger", drop column if exists "produkter", drop column if exists "henting", drop column if exists "leveringsradius_km", drop column if exists "sender_med_posten", drop column if exists "sproyter";`);
  }

}
