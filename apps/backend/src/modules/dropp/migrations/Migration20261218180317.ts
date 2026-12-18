import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261218180317 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "droppvare" drop constraint if exists "droppvare_dropp_id_foreign";`);

    this.addSql(`alter table if exists "pakkeinnhold" drop constraint if exists "pakkeinnhold_pakke_id_foreign";`);
    this.addSql(`alter table if exists "pakkeinnhold" drop constraint if exists "pakkeinnhold_vare_id_foreign";`);

    this.addSql(`alter table if exists "rabattrinn" drop constraint if exists "rabattrinn_dropp_id_foreign";`);

    this.addSql(`alter table if exists "droppvare" add constraint "droppvare_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "pakkeinnhold" add constraint "pakkeinnhold_pakke_id_foreign" foreign key ("pakke_id") references "droppvare" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table if exists "pakkeinnhold" add constraint "pakkeinnhold_vare_id_foreign" foreign key ("vare_id") references "droppvare" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "rabattrinn" add constraint "rabattrinn_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "droppvare" drop constraint if exists "droppvare_dropp_id_foreign";`);

    this.addSql(`alter table if exists "pakkeinnhold" drop constraint if exists "pakkeinnhold_pakke_id_foreign";`);
    this.addSql(`alter table if exists "pakkeinnhold" drop constraint if exists "pakkeinnhold_vare_id_foreign";`);

    this.addSql(`alter table if exists "rabattrinn" drop constraint if exists "rabattrinn_dropp_id_foreign";`);

    this.addSql(`alter table if exists "droppvare" add constraint "droppvare_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade;`);

    this.addSql(`alter table if exists "pakkeinnhold" add constraint "pakkeinnhold_pakke_id_foreign" foreign key ("pakke_id") references "droppvare" ("id") on update cascade;`);
    this.addSql(`alter table if exists "pakkeinnhold" add constraint "pakkeinnhold_vare_id_foreign" foreign key ("vare_id") references "droppvare" ("id") on update cascade;`);

    this.addSql(`alter table if exists "rabattrinn" add constraint "rabattrinn_dropp_id_foreign" foreign key ("dropp_id") references "dropp" ("id") on update cascade;`);
  }

}
