#!/usr/bin/env bash
# Bygger bildene på Mac-en og legger dem ut på bk-1. Mac-en og tjeneren har samme prosessortype, og tjeneren
# bygger ingenting. Kjør fra hvor som helst i repoet:  deploy/legg-ut.sh
#
# «bk-1» er en vert i ~/.ssh/config. Adressen står ikke her, for repoet er offentlig.
set -euo pipefail
cd "$(dirname "$0")/.."
TJENER=${BK_TJENER:-bk-1}
MAPPE=/opt/bk

# Leser en verdi som ikke er hemmelig, fra .env på tjeneren.
les() { ssh "$TJENER" "grep -E '^$1=' $MAPPE/.env | cut -d= -f2-"; }

# Sender bildet bare når det er nytt. Tidspunktet sammenlignes, for id-en er ikke lik på Mac-en og tjeneren.
send() {
  local her der
  her=$(docker image inspect -f '{{.Created}}' "$1")
  der=$(ssh "$TJENER" "docker image inspect -f '{{.Created}}' $1 2>/dev/null || true")
  if [ "$her" = "$der" ]; then
    echo "$1 er uendret"
  else
    echo "Sender $1"
    docker save "$1" | gzip | ssh "$TJENER" "gunzip | docker load"
  fi
}

BUTIKK=$(les STOREFRONT_URL)
MEDUSA=$(les MEDUSA_BACKEND_URL)
[ -n "$BUTIKK" ] && [ -n "$MEDUSA" ] || { echo "Fant ikke adressene i $MAPPE/.env. Kjør deploy/oppsett.sh først." >&2; exit 1; }

# Caddy leser Caddyfile bare ved oppstart, så den startes på nytt til slutt hvis filen er endret.
NY_CADDYFILE=$(rsync -ai deploy/compose.yml deploy/Caddyfile deploy/backup.sh "$TJENER:$MAPPE/" | grep -c 'Caddyfile$' || true)

docker build --platform linux/arm64 -f deploy/medusa.Dockerfile --build-arg STOREFRONT_URL="$BUTIKK" -t bk-medusa .
send bk-medusa
ssh "$TJENER" "cd $MAPPE && docker compose up -d --wait postgres redis medusa"

# Nøkkelen butikken viser fram til Medusa. Den er offentlig, og lages i databasen første gang Medusa starter.
NOKKEL=$(ssh "$TJENER" "cd $MAPPE && docker compose exec -T postgres psql -U bk -d bk -Atc \"select token from api_key where type = 'publishable' and revoked_at is null order by created_at limit 1\"")
[ -n "$NOKKEL" ] || { echo "Fant ingen nøkkel til butikken i databasen." >&2; exit 1; }

docker build --platform linux/arm64 -f deploy/butikk.Dockerfile \
  --build-arg NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY="$NOKKEL" \
  --build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL="$MEDUSA" \
  --build-arg NEXT_PUBLIC_BASE_URL="$BUTIKK" \
  --build-arg NEXT_PUBLIC_POSTHOG_KEY="$(les POSTHOG_KEY || true)" \
  -t bk-butikk .
send bk-butikk
docker build --platform linux/arm64 -f deploy/mcp.Dockerfile -t bk-mcp .
send bk-mcp
ssh "$TJENER" "cd $MAPPE && docker compose up -d --wait --remove-orphans && docker image prune -f >/dev/null"
# Bildene til å rulle tilbake med («for-…») tar opptil 1,2 GB per utlegg, så bare de nyeste blir stående.
ssh "$TJENER" "bash -s" < deploy/rydd-bilder.sh
if [ "$NY_CADDYFILE" -gt 0 ]; then
  ssh "$TJENER" "cd $MAPPE && docker compose restart caddy"
fi
ssh "$TJENER" "cd $MAPPE && docker compose ps --format 'table {{.Service}}\t{{.Status}}'"
