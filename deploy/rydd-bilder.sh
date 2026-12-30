#!/usr/bin/env bash
# Rydder gamle bilder til å rulle tilbake med, så disken på tjeneren ikke fylles. Bildene heter «for-…»
# (bk-medusa:for-hoder540). De nyeste per tjeneste blir stående, og eldre merkelapper slettes. Bildene som kjører,
# røres ikke. legg-ut.sh kjører dette på tjeneren etter hvert utlegg:  ssh bk-1 "bash -s" < deploy/rydd-bilder.sh
set -euo pipefail
BEHOLD=${1:-3}

for navn in bk-medusa bk-butikk bk-mcp; do
  # Nyeste bilde først, etter når det ble bygget. Flere merkelapper på samme bilde teller som ett.
  docker image ls "$navn" --format '{{.CreatedAt}}|{{.ID}}|{{.Tag}}' | sort -r |
    awk -F'|' -v behold="$BEHOLD" '$3 ~ /^for/ { if (!($2 in sett)) { sett[$2] = 1; antall++ } if (antall > behold) print $3 }' |
    while read -r merke; do
      docker rmi "$navn:$merke" >/dev/null
      echo "Slettet $navn:$merke"
    done
done
