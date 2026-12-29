# Batcher og fordelingsnøkkel

Status: regel A (pro rata) ble bestemt 2026-12-10 og bygget 2026-12-22 som antall plugger per medbonde per sort. Den er erstattet 2026-12-29: hver sort har én eier, og bare det som er kjøpt inn sammen, deles, med én prosent. Se [forste-dropp-betaling.md](forste-dropp-betaling.md), «Flere bønder i samme dropp». Resten her er forslag og historie.

Partneren her er det samme som en blomsterbonde i [blomsterbonder.md](blomsterbonder.md). Modellen er ikke låst til to.

## Problemet

Kunden ser ett produkt, for eksempel `Skabiosa 'Blackberry Scoop'`. Bak produktet står flere brett, og vi bidrar med ulikt antall. Vi vil se salg per person for å dele overskudd etter bidrag. Kunden skal ikke merke noe.

## Modell

```mermaid
erDiagram
  PRODUKTVARIANT ||--o{ BATCH : "har"
  SLIPP ||--o{ BATCH : "leveres i"
  BATCH ||--|{ ANDEL : "fordeles med"
  PARTNER ||--o{ ANDEL : "eier"
```

| Begrep | Hva | Felter |
|---|---|---|
| Partner | Den som får en andel | navn |
| Batch | Et brett eller parti av én variant, altså en sort i en bestemt form | kode, variant, slipp, antall salgbare enheter, kilde (import/egen), innkjøpskost, status, notat |
| Andel | Fordelingsnøkkel for batchen | partner, prosent. Summen per batch er 100 |

Eksempler:

| Batch | Variant | Antall | Nøkkel |
|---|---|---|---|
| `BS-27-01` | Blackberry Scoop | 104 | Marte 50 / Fjola 50 (felles import) |
| `CP-27-01` | Pyntekorg 'Purity' | 72 | Marte 100 |
| `CP-27-02` | Pyntekorg 'Purity' | 40 | Fjola 100 |

Lageret til en variant er summen av batchene. Ny batch øker lageret. Kunden ser bare «X igjen».

## Hvilken batch tar et salg fra?

To batcher av samme variant med ulik nøkkel, og bare deler av lageret blir solgt. Vi har valgt regel A.

| Regel | Slik virker den | Konsekvens |
|---|---|---|
| **A. Pro rata (valgt)** | Omsetningen for en variant i et slipp deles etter hvor mye hver har levert: `Σ(antall × andel) / Σ(antall)` | Rettferdig uansett rekkefølge. Usolgte planter blir et felles tap. Ingen manuell jobb. |
| B. Først inn, først ut | Salg trekkes fra eldste batch først | Den som registrerer først får solgt først. Den andre sitter igjen med det usolgte. |
| C. Fysisk plukk | Vi registrerer hvilket brett som faktisk ble pakket | Mest nøyaktig, men manuelt arbeid ved pakking. |

Med eksemplet over og regel A: 112 plugger 'Purity' levert, 72 fra Marte og 40 fra Fjola. Selger vi 84 til 39 kr, er omsetningen 3 276 kr. Marte får 72/112 = 2 106 kr, Fjola 40/112 = 1 170 kr.

Regel A trenger ingen kobling mellom ordrelinje og batch. Rapporten regnes ut fra batcher og salgstall per variant. Det er minst kode og minst som kan gå galt.

## Rapport

Per slipp, per partner:

- omsetning eks. mva og eks. frakt, etter regel A
- refusjoner trekkes fra variantens omsetning før fordeling
- varekost per batch fordeles med samme nøkkel (hvis vi fyller inn kost)

Felleskostnader (frakt, emballasje, betalingsgebyr, drift av butikken) ligger ikke på batch. De trenger en egen regel, for eksempel fordeling etter omsetningsandel. Ikke bestemt.

Rapporten er et grunnlag for oppgjør, ikke regnskap.

## Bygging

Liten egen modul i Medusa: to tabeller (batch, andel), kobling til produktvariant, én adminside for registrering og én for rapport.

Alternativ uten egen kode: ett lagersted per partner i Medusa. Gir antall per person, men ikke delt nøkkel på felles brett og ingen pro rata. Dekker ikke behovet.

## Åpne spørsmål

- Hvordan fordeles felleskostnader? Forslag i [blomsterbonder.md](blomsterbonder.md): alle slipp betaler 5 % av plantesalget til plattformen, også våre egne.
- Skal arbeid med å drive frem felles importerte plugger gi høyere andel til den som gjør jobben?
