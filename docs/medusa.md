# Medusa: det som er bygget, og skissen videre

Status 2026-12-18: grunnmuren og plantebiblioteket er bygget og kjører lokalt. Resten er skisse. Punkter merket *verifiser* er ikke testet.

## Teknologi (landet 2026-12-18)

| Del | Valg |
|---|---|
| Butikkmotor | Medusa 2.25, TypeScript, PostgreSQL 16 |
| Butikkfront | Next.js-starteren til Medusa i `apps/storefront`, som skal få designet fra `design/blaatrykk/` |
| Repo | Monorepo med pnpm og Turborepo: `apps/backend` og `apps/storefront` |
| Lokalt | Node 22.24 (`.nvmrc`), Postgres i Docker på port 54330 (`docker-compose.yml`) |
| Søk | Medusas søkemodul med Postgres. Ingen egen søketjeneste |
| Betaling | Vipps, med hver bondes egne nøkler. Ikke bygget |
| Innlogging | E-post med passord og Google fra start (innebygd i Medusa). Passkey og Vipps må skrives selv |
| Drift | Ikke valgt |

Slik kjører du det: se `README.md` i roten.

## Bygget

### Grunnmuren

Medusa og butikkfronten er satt opp med `create-medusa-app` og flyttet inn i repoet. Backend svarer på http://localhost:9000, admin på `/app`, butikkfronten på http://localhost:8000.

Ikke gjort ennå: databasen har Medusas eksempeldata (fire klesplagg, region Europa, euro), og butikkfronten er startmalen uendret. Norge, NOK og MVA settes opp når handelen bygges. MVA venter på svar om bonden er registrert.

### Plantebiblioteket

Egen modul, `apps/backend/src/modules/plantebibliotek`. Biblioteket er felles og eies av ingen bonde. Det er oppslagsverket, ikke varene: pris, lager og eier ligger på produktet en bonde lager når hun legger en sort i sitt dropp, og produktet peker på sorten her.

```mermaid
erDiagram
  PLANTEART ||--o{ PLANTESERIE : "har"
  PLANTEART ||--o{ PLANTESORT : "har"
  PLANTESERIE ||--o{ PLANTESORT : "samler"
  PLANTEART ||--o{ PLANTEBILDE : "har"
  PLANTESORT ||--o{ PLANTEBILDE : "har"
```

| Modell | Hva | Viktige felt |
|---|---|---|
| `planteart` | Arten, for eksempel *Scabiosa atropurpurea*. Det som er likt for alle sortene, skrives én gang her | Adresse (latinsk navn), latinsk og norsk navn, andre navn, slekt, familie, levetid, bruk, lys, høyde, planteavstand, blomstring, herdighet, omtale, dyrkeråd |
| `planteserie` | En gruppe sorter fra samme foredler: Scoop, Focal Scoop | Navn, omtale, foredler |
| `plantesort` | Det kunden velger: 'Banana Scoop' | Adresse, navn og fullt navn, andre navn, farge med ord, fargegrupper, blomsterstørrelse, egenskaper, omtale |
| `plantebilde` | Bilde av en sort eller en art | Rolle, kreditering, kilde, rettighet, merket for KI, rekkefølge |

Regler som er bygget inn:

- **Alt er kuratert.** Art, sort og bilde har status foreslått, godkjent eller avvist. Bare det som er godkjent, vises og kan søkes i.
- **En godkjent sort må ha et portrett**, det frilagte blomsterhodet. Det er bildet som vises på pluggbrettet når man handler.
- **Hvert bilde må ha rettighet og KI-merking.** Rettigheten er eget, tillatelse eller uavklart. Tillatelse krever kilde, og alt som er klarert, krever et navn å kreditere.
- **Bildene er felles** (Marte 2026-12-18): den som legger inn et bilde, bidrar til biblioteket, og andre bønder kan velge det til sitt dropp. Det gjelder bare visning på Blomsterkollektivet. Hvem som la det inn, kobles til bonden når den modellen finnes.
- **Adressene endres aldri.** Artens adresse er det latinske navnet, sortens er entydig innenfor arten. De trykkes i QR-koder (se [blomster.md](blomster.md)).
- **Arten legges inn i ett løp** med serier, sorter og bilder. Feiler noe, tas alt bort igjen.

API for butikken (krever butikkens publiserbare nøkkel):

| Kall | Svar |
|---|---|
| `GET /store/plantebibliotek/sorter` | Søk og filter: `q`, `farge`, `levetid`, `bruk`, `serie`, `art`, `limit`, `offset`. Gir sortene, antall treff og hva man kan snevre inn på |
| `GET /store/plantebibliotek/arter` | Alle arter med antall sorter |
| `GET /store/plantebibliotek/arter/:art` | Arten med serier, sorter og bilder |
| `GET /store/plantebibliotek/arter/:art/:sort` | Sorten med art, serie og bilder |

Søket treffer på sortsnavn, serie, latinsk og norsk artsnavn, andre navn, farge og egenskaper. Det tåler ikke skrivefeil: «bananna» gir ingen treff. Det gjør bare Medusas betalte søk, eller en egen søketjeneste.

Lagt inn: *Scabiosa atropurpurea* med fire serier, de tretten Scoop-sortene og to bilder per sort (`src/scripts/legg-inn-scoop.ts`). Høyde, lys og dyrkeråd er ikke lagt inn, for de er ikke kontrollert. Bildene er Danzigers og står som uavklart.

Ikke bygget i biblioteket: at en bonde foreslår en plante eller laster opp et bilde, at administrator godkjenner, endring av det som ligger der, sider i butikken, og hvem som selger en sort.

## Modellene som kommer

Bestemt av Marte 2026-12-18:

| Modell | Hva |
|---|---|
| Bruker og roller | Én innlogging kan være kunde, bonde og administrator. Alle er kunder. Bonde er noe man får i tillegg når man er godkjent |
| Kunde | Medusas kundemodell: profil, adresser og bestillinger |
| Bonde | Egen modell med egen innloggingsside. Bønder skal ikke inn i Medusa-admin. Har eget Vipps-salgssted |
| Dropp | Hører til en bonde. Bonden sender en forespørsel, og Marte godkjenner |
| Produkt i dropp | Et Medusa-produkt med egen id og bonden som eier, koblet til en sort i biblioteket. Har pris, lager og bildene bonden har valgt fra biblioteket |
| Pakke | Hører til et dropp, med fast innhold og fast pris |

Marte eier plattformen. Hun og Fjola registrerer seg selv, og ingen personer legges inn av skript.

## Skissen fra før

Skrevet før byggingen startet. Der den sier noe annet enn avsnittene over, gjelder avsnittene over. Særlig: art og sort er ikke lenger produktkategori og produkt, de ligger i plantebiblioteket, og produktet er bondens vare i et dropp.

### Byggeklosser

| Behov | Løsning |
|---|---|
| Produkter, pakker, lager, ordre, kunder | Medusa standard |
| Farge, høyde, blomstring | Egne felter på produkt, farge som filter i butikken |
| Slipp | Egen modell: navn, sendeuke, status (planlagt / kommer / åpent / pakkes / sendt). Se [slipp.md](slipp.md) |
| Plugg i slipp | Kobling mellom slipp og produktvariant, med «sluppet» eller «kommer» |
| Forhåndsbestilling | Alt som ligger i et åpent slipp er forhåndsbestilling. Lager = sum av batcher |
| Plan | Egen modell: kunde, slipp, variant, antall. E-post når sorten slippes. *Verifiser* om Medusas ønskeliste-oppskrift kan brukes |
| Ferdig pakke | Gruppe av ordrelinjer, én per sort, merket med pakken de hører til. Vises som én enhet for kunden. Se [slipp.md](slipp.md) |
| Art, sort og form | Art = produktkategori, sort = produkt, form = produktvariant (plugg, frø, plante, barrot). Adresser og QR i [blomster.md](blomster.md) |
| Varer utenom slipp | Frø går i vanlig handlekurv og sendes med en gang (bestemt 2026-12-11). Butikken får dermed to måter å handle på: brett per slipp og vanlig kurv. Se [fro.md](fro.md) |
| Batch og fordeling | Egen modul, se [batch-og-fordeling.md](batch-og-fordeling.md) |
| Blomsterbønder | Retning, ikke bygget. Bonde som egen modell med innlogging og rettigheter. Slipp har én ansvarlig bonde. Betalingen går til bondens eget Vipps-salgssted, så en egen Vipps-kobling må velge nøkler per slipp. Ingen ordresplitt og ingen utbetaling. Se [blomsterbonder.md](blomsterbonder.md) |
| Legg til i bestilling | Se under |

Medusa har en offisiell guide for forhåndsbestilling: <https://docs.medusajs.com/resources/how-to-tutorials/tutorials/preorder>. Vår variant er enklere fordi hele butikken går i slipp.

## Legg til i bestillingen

Kunden har en bestilling i et åpent slipp og vil legge til plugger uten ny frakt. To måter:

### A. Tilleggsordre på samme brett (anbefalt startpunkt)

Tillegget er en ny, vanlig ordre som kobles til den første. Vi innfører «brett» som grupperer en kundes ordre i et slipp. Har kunden et åpent brett, tilbys fraktvalget «Legges på brettet ditt» til 0 kr.

- Vanlig kasse og vanlig betaling. Alle betalingsmåter virker som ellers.
- Kunden ser ett brett i «Brettet mitt», selv om det er flere ordre bak.
- Pakkelisten vår må slå sammen ordre per brett.

### B. Endring av eksisterende ordre

Medusa har ordreendring innebygd: nye varer legges til ordren, og differansen betales på samme ordre ([dokumentasjon](https://docs.medusajs.com/resources/commerce-modules/order/edit)). Arbeidsflytene `orderEditAddNewItemWorkflow` og `confirmOrderEditRequestWorkflow` finnes.

- Én ordre, ryddigst for kunden.
- Funksjonen er laget for at butikken endrer ordren i admin. Vi må lage egen rute som lar kunden gjøre det selv, og egen betaling av differansen i butikken. *Verifiser.*
- Dokumentasjonen sier at nye varer krever fraktmetode. Om det kan hoppes over er ikke testet. *Verifiser.*

### Vurdering

A bruker standard kasse der pengene går, og legger det egne i gruppering og visning. B gir penere data, men mer egen kode rundt betaling. Start med A. Bytt til B hvis en liten test viser at kundestyrt ordreendring med betaling er grei å få til.

Uansett: slippet styrer alt. Når vi starter pakking, låses brettene.

## Ikke bestemt

- Betalingsløsning og om beløpet trekkes ved bestilling eller ved sending
- Fraktintegrasjon
- Hosting
- Butikkfront: Medusas Next.js-starter som utgangspunkt er det enkleste
