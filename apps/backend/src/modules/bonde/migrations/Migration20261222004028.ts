import { Migration } from "@medusajs/framework/mikro-orm/migrations";

// Adressen til hver hendelse (/bonde/<bonde>/kurs/<handle>). Hendelsene som finnes, får den av tittelen, som
// tilHandle i src/lib/handle.ts: små bokstaver, æ/ø/å blir ae/o/a, aksenter faller bort, resten blir bindestrek.
// Like titler hos samme bonde får -2, -3 i den rekkefølgen de ble lagt inn, og de som ikke er slettet, kommer først.
export class Migration20261222004028 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "hendelse" add column if not exists "handle" text null;`);
    this.addSql(`
      with grunn as (
        select id, bonde_id, deleted_at, created_at,
          coalesce(nullif(trim(both '-' from regexp_replace(
            translate(replace(replace(replace(lower(tittel), 'æ', 'ae'), 'ø', 'o'), 'å', 'a'),
              'áàâäãéèêëíìîïóòôöõúùûüýÿçñ', 'aaaaaeeeeiiiiooooouuuuyycn'),
            '[^a-z0-9]+', '-', 'g')), ''), 'hendelse') as handle
        from "hendelse"
        where "handle" is null
      ), nummer as (
        select id, handle, row_number() over (
          partition by bonde_id, handle order by deleted_at nulls first, created_at, id
        ) as nr
        from grunn
      )
      update "hendelse" h
      set "handle" = case when n.nr = 1 then n.handle else n.handle || '-' || n.nr end
      from nummer n
      where h.id = n.id;
    `);
    this.addSql(`alter table if exists "hendelse" alter column "handle" set not null;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_hendelse_bonde_id_handle_unique" ON "hendelse" ("bonde_id", "handle") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "IDX_hendelse_bonde_id_handle_unique";`);
    this.addSql(`alter table if exists "hendelse" drop column if exists "handle";`);
  }

}
