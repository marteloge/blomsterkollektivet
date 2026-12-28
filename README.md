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

Lokalt sendes ingen e-post. Lenken for «glemt passord» og varslene til administrator og bønder står i loggen til serveren.

### E-post

E-post sendes gjennom [Resend](https://resend.com) når serveren har `RESEND_API_KEY` og `EPOST_FRA` (avsenderen, for
eksempel `Blomsterkollektivet <hei@blomsterkollektivet.no>`) i `apps/backend/.env`. Domenet til avsenderen må være
godkjent hos Resend. Uten dem sendes ingen e-post, heller ikke i drift. På tjeneren er begge satt, og «glemt passord»
er prøvd for både kunde og administrator (2026-12-20). `MEDUSA_BACKEND_URL` må også være satt der, ellers peker
lenkene til admin i e-postene til localhost.

Administrator får e-post og et varsel under bjella i admin når en søknad om å bli bonde, en søknad om dropp, et dropp
til godkjenning eller et sortforslag venter. Bonden får e-post når administrator har svart.

### Innlogging med Google

Knappen «Fortsett med Google» vises på `/logg-inn` og `/ny-konto` når serveren har nøkler fra Google. Satt opp og prøvd
2026-12-28 (se «Innlogging med Google» i [`docs/drift.md`](docs/drift.md)).

- Nøklene ligger i `apps/backend/.env` som `GOOGLE_CLIENT_ID` og `GOOGLE_CLIENT_SECRET`. Serveren må startes på nytt
  etter at de er lagt inn.
- Adressen Google sender kunden tilbake til, er `STOREFRONT_URL` + `/logg-inn/google`. Den må stå som «Authorized
  redirect URI» på klienten hos Google. I dag står `https://blomsterkollektivet.no/logg-inn/google` og
  `http://localhost:8100/logg-inn/google` der.

Skissene ses uten noe av dette: `python3 tools/forhandsvis.py`, og åpne http://127.0.0.1:4173/.

## Hvor langt det er kommet

Se [`docs/medusa.md`](docs/medusa.md). Kort: forsiden, droppsiden med brettet og plantebiblioteket er bygget, med bonde,
dropp, varer og rabatt i Medusa. Man kan lage konto, logge inn og søke om å bli bonde. En bonde kan søke om et dropp,
sette det opp selv og få det lagt ut, og administrator godkjenner i admin. Mangler en sort i plantebiblioteket, kan
bonden foreslå den, og administrator godkjenner den før den vises. Biblioteket har en side per slekt
(`/blomst/scabiosa`) og er lagt til rette for søkemotorer. Bondens sider har egen farge og egen meny, og bonden har
en profil og en egen side i butikken (`/bonder/<navn>`). Administrator og bonde får varsler på e-post når en nøkkel
fra Resend er lagt inn. Kassen og Vipps er ikke bygget, så ingen kan bestille ennå. Hva som mangler før
forhåndsbestillingen kan åpne, står i [`docs/for-lansering.md`](docs/for-lansering.md).

## Drift

Butikken og Medusa kjører på en egen tjener hos Hetzner. Filene ligger i `deploy/`, og en ny utgave legges ut med
`deploy/legg-ut.sh`. Hva som kjører, hvorfor, og hva som gjenstår, står i [`docs/drift.md`](docs/drift.md).
