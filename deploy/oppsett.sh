#!/usr/bin/env bash
# Første oppsett av en ny tjener (Ubuntu på Arm). Trygg å kjøre flere ganger.
# Kjør fra Mac-en:  ssh bk-1 'bash -s' < deploy/oppsett.sh
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
MAPPE=/opt/bk

# Vekselminne: en minnetopp skal ikke drepe databasen.
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Docker fra Dockers eget pakkelager.
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=arm64 signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -qq
  apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-compose-plugin rsync >/dev/null
fi

# SSH tar bare nøkler. Filen leses før 50-cloud-init.conf, og første verdi vinner.
printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\n' > /etc/ssh/sshd_config.d/10-bk.conf
sshd -t
systemctl reload ssh

# Hemmelighetene lages her og finnes bare på tjeneren. De skrives aldri ut.
mkdir -p "$MAPPE/backup"
if [ ! -f "$MAPPE/.env" ]; then
  umask 077
  cat > "$MAPPE/.env" <<EOF
POSTGRES_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 32)
COOKIE_SECRET=$(openssl rand -hex 32)
# Adressene utenfra. Butikken bygges med dem (deploy/legg-ut.sh), så et bytte krever ny utlegging.
STOREFRONT_URL=https://ny.blomsterkollektivet.no
MEDUSA_BACKEND_URL=https://api.blomsterkollektivet.no
# Fjern # når domenet peker hit. Da starter Caddy.
# COMPOSE_PROFILES=ute
EOF
fi

# Nattlig kopi av databasen og bildene (deploy/backup.sh).
echo '30 2 * * * root /opt/bk/backup.sh 2>&1 | logger -t bk-backup' > /etc/cron.d/bk-backup

echo "Ferdig: $(docker --version), vekselminne $(swapon --show --noheadings | awk '{print $3}')"
