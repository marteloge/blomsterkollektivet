# Kurs og selvplukk

Sidene for hendelsene til bonden. Bygget 2026-12-22.

## Adressene

| Side | Adresse | Når den finnes |
|---|---|---|
| Kurs | `/bonde/<bonde>/kurs/<kurs>` | Hendelsen har typen `kurs` og en gang igjen. Ellers 404 |
| Kursets kalender | `/bonde/<bonde>/kurs/<kurs>/kalender.ics` | Som kurset. Bare dette kurset |
| Selvplukk | `/bonde/<bonde>/selvplukk` | Bonden har minst én selvplukkdag med en gang igjen. Ellers 404 |

- `<kurs>` er `hendelse.handle`. Den lages av tittelen når hendelsen legges inn (`tilHandle`, som for bønder og dropp), og er unik per bonde blant hendelsene som ikke er slettet. Finnes den alt, får den `-2`, `-3`. En ny tittel gir ikke ny adresse, så lenker som er delt, virker.
- Hendelsene som fantes, fikk adressen i migreringen `Migration20261222004028` (samme regel i SQL).

## Hvilke typer som får egen side

- **kurs**: egen side. Det er det man betaler for og melder seg på, og det folk søker etter.
- **selvplukk**: én side for hele sesongen, ikke én per dag.
- **aapen_hage, marked, annet**: ingen egen side. De står bare under «Det som skjer» på bondens side. En åpen hage eller et marked er ikke et kurs, selv med påmelding, og skal ikke ligge under `/kurs/`.

## Kurssiden

Bondens farger og skrift (samme ramme som påmeldingssiden), tittel, når (også det som gjentas), hvor, pris, ledige plasser, hvem som holder det med lenke til bonden, teksten og alle datoene som er igjen (høyst 12). Passerte datoer står ikke. Knappene er de samme som ellers: «Meld deg på» (dialogen), «Følg», «Del» (deleboksen) og «Legg i kalenderen».

Strukturerte data: én `Event` per dato med `offers` (pris, valuta, `InStock` eller `SoldOut` av plassene), `location`, `organizer` (bonden) og `eventStatus`, og `BreadcrumbList` (Blomsterkollektivet › bonden › kurset). Tittel, beskrivelse og delingskort på fire språk, og `canonical`.

## Selvplukksiden

Hver selvplukkdag med når, hvor, pris, tekst, påmelding og datoene, og åpningstidene fra «Besøk» under. Åpningstidene alene gir ikke en selvplukkside: de gjelder besøk generelt.

## Lenkene

- «Det som skjer» på bondens side og widgeten: tittelen lenker til siden, og det neste kurset har «Om kurset».
- Bondens `kalender.ics`: `URL` er siden.
- Strukturerte data på bondens side: `Event.url` og `offers.url` er siden.
- `/admin/siden`, «Det som skjer»: adressen og «Se siden» under hvert kurs og hver selvplukk som ikke er passert.

Koden: `apps/storefront/src/modules/bk/hendelse/` og `app/(butikk)/bonde/[handle]/kurs`, `.../selvplukk`.
