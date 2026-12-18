# Teknisk skisse (Medusa)

Status: skisse før bygging. Ingenting er satt opp ennå. Punkter merket *verifiser* er ikke testet.

## Byggeklosser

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
