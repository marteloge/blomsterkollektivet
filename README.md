# Blomsterkollektivet

Felles nettbutikk der blomsterbønder selger pluggplanter gjennom dropp. Domene: `blomsterkollektivet.no`.

| Mappe | Innhold |
|---|---|
| [`docs/`](docs/README.md) | Notater, beslutninger og loggen. Start i `docs/README.md` |
| [`design/`](design/) | Skissene. Retningen som gjelder er `design/blaatrykk/` |
| `apps/backend/` | Medusa: butikkmotor, plantebibliotek og API |
| `apps/storefront/` | Butikkfronten i Next.js |
| `tools/` | Småverktøy for skissene |

## Kjøre lokalt

Trenger Node 22.24 (`.nvmrc`), pnpm og Docker.

```sh
docker compose up -d --wait        # Postgres på port 54330
pnpm install
cp apps/backend/.env.template apps/backend/.env
cd apps/backend
pnpm exec medusa db:migrate        # tabeller, søkeindekser og grunndata
pnpm exec medusa exec ./src/scripts/legg-inn-scoop.ts   # Scoop-sortene i plantebiblioteket
pnpm exec medusa exec ./src/scripts/legg-inn-testdropp.ts   # testdata: en bonde og et lite dropp
pnpm dev                           # http://localhost:9000, admin på /app
```

Butikkfronten, i et annet vindu:

```sh
cp apps/storefront/.env.template apps/storefront/.env.local   # og lim inn nøkkelen, se filen
cd apps/storefront && pnpm dev     # http://localhost:8000
```

Administratorbruker lager du selv: `cd apps/backend && pnpm exec medusa user -e <e-post> -p <passord>`.

Skissene ses uten noe av dette: `python3 tools/forhandsvis.py`, og åpne http://127.0.0.1:4173/.

## Hvor langt det er kommet

Se [`docs/medusa.md`](docs/medusa.md). Kort: forsiden, droppsiden med brettet og plantebiblioteket er bygget, med bonde,
dropp, varer og rabatt i Medusa. Innlogging, bondens egne sider, kassen og Vipps er ikke bygget.
