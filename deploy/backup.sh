#!/bin/sh
# Nattlig kopi av databasen og de opplastede bildene til /opt/bk/backup, sju dager tilbake.
# Hetzners daglige kopi av disken tar dem med, så en kopi av databasen alltid er hel.
#
# Tak: kopiene ligger på samme disk og samme konto som tjeneren, og ingen får beskjed hvis dette feiler.
# Før det finnes ordre, skal de også til et lager utenfor Hetzner, med varsel (docs/drift.md).
set -eu
cd /opt/bk
dag=$(date +%F)

# Skrives til en midlertidig fil, så en halv kopi aldri ser ferdig ut.
docker compose exec -T postgres pg_dump -U bk -d bk -Fc > "backup/db-$dag.dump.del"
mv "backup/db-$dag.dump.del" "backup/db-$dag.dump"

docker run --rm -v bk_filer:/filer:ro -v /opt/bk/backup:/ut alpine tar czf "/ut/filer-$dag.tgz" -C /filer .

find backup -type f -mtime +7 -delete
echo "ok db-$dag.dump $(du -h "backup/db-$dag.dump" | cut -f1)"
