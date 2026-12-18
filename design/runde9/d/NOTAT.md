# Runde 9 · D · «Tidsbrettet»

## Ideen
Du kjøper våren før den finnes: forsiden er et pluggbrett du kan dra gjennom tiden, fra tomme celler nå, via spirer om vinteren og plugger i april, til blomster etter frosten.
Butikken selger i slipp. Ett slipp er én bonde, ett sett sorter og én sendeuke, og alt vises som en avtale i tid, ikke som en hylle.
Du handler ikke i en kurv. Du fyller ditt eget brett, celle for celle, og ser fargene du får før du betaler.

## Det som er annerledes
- **Å selge:** Bonden åpner et slipp i eget navn, bestemmer sorter, antall og uke, og får betalt (Vipps-steget sier «Betal til Fjola · Blom i vase»). Forsiden har en egen seksjon og et skisseskjema for nye bønder, og et tomt «Plass til deg?»-kort ved siden av Fjola og Marte.
- **Å kjøpe:** Hver pakke fyller 3, 6 eller 12 celler i «Ditt brett» med blomsterhodene, og en fargestripe viser blandingen. Hver sort viser hvor mange plugger som er igjen; knapper blir grå når en pakke ikke får plass, og rester under 3 forklares. Ventetiden er en del av kjøpet: tidslinja «Nå → vokser hos Fjola → april 2027 → etter frosten» står øverst, du krysser av for at du betaler nå og at uka ikke er satt, og for at sortene ikke skal formeres. Kvitteringen er en plantelapp der markøren har flyttet seg til «vokser hos Fjola».
- Fullførte bestillinger lagres i localStorage og trekkes fra beholdningen, både på bestill og på forsiden.

## Skrift og farger
- Bricolage Grotesque (smal bredde, 75–88 %, tung vekt) til titler og brødtekst. Fragment Mono til tid, datoer og etiketter.
- Torv `#1d1611`, papir `#f4eee3`, spiregrønn `#c8f04c` (knapper, «nå»), mørk rosa `#a3184f` til små etiketter på lyst. Vipps-steget bruker oransje `#ff5b24`.

## Bilder
- `scoop/<id>.webp` for de 13 sortene (tidsbrettet, sortslista, brettet, plantelappen).
- `scoop/red-velvet-stilker.webp` i Scoop-seksjonen (bare desktop).
- `folk/fjola.jpg`, `folk/marte.jpg` (Marte med utsnitt `object-position: 43% 30%`).
- `plansjer/skabiosa-1793.webp`.
- Spirer og logo er tegnet i SVG. Ingen KI-bilder.

## Uferdig eller usikkert
- Scoop-bildene og Fjolas portrett er ikke klarert (står i bunnteksten).
- Ingen kontaktadresse for bønder finnes. Skjemaet sender ingenting.
- «Ca. N uker til april» regnes fra dagens dato til 1. april 2027, ikke til sendeuka, som ikke er satt.
- Beholdningen er bare per nettleser. Ekte felles beholdning trenger en server.
- På mobil ligger «Ditt brett» under sortslista. Bunnlinja viser sum og de siste sortene som små hoder, men du ser ikke brettet fylles mens du velger. En utvidbar skuff kunne løst det.
- 104 plugger går ikke opp i pakker på 3/6/12. De siste 2 av en sort kan ikke kjøpes. Det må eieren ta stilling til.
- Tidsbrettet har ett slipp. Når flere slipp er åpne, må forsiden vise flere brett eller en rad med slipp.
- Skjermbildene for 390 er tatt med pikseltetthet 2 (780 × 1688).
