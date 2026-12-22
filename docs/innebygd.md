# Innebygd på bondens egen nettside

Marte 2026-12-20: noen bønder har allerede en egen nettside, og vil bare ha booking og det de selger der, som en widget. Kan de hente ut enkelte deler og vise dem på sin egen side?

Svar: ja. Det passer godt med modellen, for salget går fortsatt gjennom kassen hos oss.

Status 2026-12-21: rammene er bygget (bolk 8), ikke tegnet. Adressene er `/innebygd/<bonde>/dropp`, `/innebygd/<bonde>/skjer`, `/innebygd/<bonde>/folg` og `/innebygd/<bonde>/omtaler`, med `noindex`. Bonden henter koden på `/admin/innebygd`. Valgene: widgeten bruker temaet fra bondens side, «Bestill» og lenkene åpner en ny fane, og linjen «Gjennom Blomsterkollektivet» forsvinner med Pro (`widget_uten_merke`). Kalenderen ligger på `/bonde/<bonde>/kalender.ics`. Ikke bygget: skriptet og strømmen (punkt 3 og 4 under). Lenken til personvernet i Følg-widgeten mangler, fordi personvernerklæringen ikke er skrevet.

## Hva som kan bygges inn

| Del | Hva den viser | Hva som skjer ved trykk |
|---|---|---|
| Det åpne droppet | Kortet med sortene, fristen og «Bestill» | Kassen åpner hos oss, i en ny fane |
| Det som skjer | Kurs, åpen hage og marked, med «Legg i kalenderen» | Påmelding hos oss, når den finnes |
| Følg | Feltet for e-post og «Følg» | Samme velkomst-e-post og avmelding som på siden |
| Omtalene | Snittet og de siste omtalene | Lenke til alle omtalene på siden hennes |
| Kalenderen | `/bonde/<bonde>/kalender.ics`, finnes allerede i planen | Hennes egen kalender eller nettside henter den selv |

## Slik virker det

1. **Lenke eller knapp.** «Bestill hos Blomster i Byen» med lenke til siden eller droppet. Virker i dag, og krever ingenting.
2. **En ramme (iframe).** En egen adresse uten topp og bunn, for eksempel `/innebygd/<bonde>/dropp`. Hun limer inn én linje i Wix, Squarespace eller WordPress. Det er den enkleste ekte widgeten, og den vi bør starte med. *Verifiser* hvilke planer i Wix og Squarespace som tillater egen kode.
3. **Et skript.** Én linje med `<script>` som tegner delen rett inn på siden hennes. Det tilpasser seg bedre i høyde og farger, men krever mer å bygge og vedlikeholde. Det bør vente til rammen er i bruk.
4. **Data.** Kalenderen (`.ics`) og en strøm med droppene og hendelsene. API og MCP er allerede tenkt som Pro i [prismodell.md](prismodell.md).

## Det som må være riktig

- **Kassen åpner hos oss, ikke i rammen.** Nettlesere stenger informasjonskapsler fra andre nettsteder i en ramme, så handlekurven og innloggingen ville ikke virket. Vipps vil heller ikke åpnes inne i en ramme. Derfor åpner «Bestill» en ny fane på blomsterkollektivet.no.
- **Bare `/innebygd/` kan vises i en ramme.** Resten av butikken, særlig kassen og kontoen, skal nekte. Ellers kan en annen side legge butikken vår i en usynlig ramme og lure folk til å trykke (clickjacking). Bygget i `apps/storefront/next.config.js`: hele butikken sier `frame-ancestors 'self'`, og bare `/innebygd/` sier `frame-ancestors *`. Caddy på serveren er ikke sjekket.
- **Følg i en widget samler e-post til vår liste.** Samtykketeksten og lenken til personvernet må stå i widgeten, og det samme vernet mot spam som på siden (felle-felt og grense per adresse).
- **Omtalene viser vi slik vi viser dem hos oss.** Snittet, antallet og linjen om hvordan vi sjekker at de kommer fra ekte kjøpere, følger med. Hun kan ikke velge ut de beste.
- **Ingen sporing fra oss** på siden hennes.

## Pris

Forslag: widgetene er gratis, med en liten linje «Gjennom Blomsterkollektivet». De gir salg gjennom kassen, og vi tar betalt per dropp. Med Pro kan hun fjerne linjen og bruke fargene sine. Det passer med at egne farger er Pro.

## Rekkefølgen

Det åpne droppet først, fordi det gir salg. Så det som skjer, så følg, så omtalene. Spør bøndene som har egen nettside, hva de savner mest, før vi lager mer enn droppet.

## Spørsmål til Marte

- Skal widgeten ha bondens farger fra siden hennes, eller holde seg nøytral?
