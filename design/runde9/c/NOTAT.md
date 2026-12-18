# Runde 9 · C · «Brettet»

## Ideen
Et slipp er et pluggbrett som tilhører én bonde, og du kjøper plasser i det. Hver plugg i slippet er en rute du kan se: Banana har 104 ruter, French Vanilla 312, og rutene fylles i sortens farge når du velger en pakke. Butikken er en slippliste med bondens navn på hver rad, ikke en hylle med varer.

## Hva er annerledes
- **Å selge:** Forsiden er bygd som en slippliste (01 Scoop · Fjola, 02 ikke kunngjort, «Ditt slipp?»). Bøndene står med navn, bilde og status (åpent slipp / ikke noe åpent nå). Et tredje, tomt kort og en egen rosa seksjon inviterer nye bønder.
- **Å kjøpe:** Du kjøper av Fjola, ikke av «butikken»: hun står i toppen, i kurven, i Vipps-steget («Betaling til Fjola · Blom i vase») og på kvitteringen. Hver sort viser sitt eget brett med alle plugger, hvor mange som er dine og hvor mange som er ledige. Pakkene er tegnet som små brett (3, 6, 12 ruter). Kurven heter «Ditt brett» og viser hver plugg som en rute med blomsterhodet i. Tiden hører med i kjøpet: «sendes april 2027, uka er ikke satt» står der man bestemmer seg.
- Flyten: Velg → Levering (med avkrysning for at sortene er beskyttet) → Vipps (stand-in, Godkjenn/Avbryt) → Kvittering med plantepinner per sort. Antall per sort kan ikke overstige det som finnes. Tilstand i localStorage, steg i URL-en (#velg, #levering …), tilbakeknappen virker.

## Typografi og farger
- Bricolage Grotesque (smal bredde, 800) til overskrifter og tekst; Instrument Serif kursiv til navn på bønder og sorter, og til ett ord i hver overskrift. Begge fra Google Fonts.
- Mørkt «torv» #1d1814 og svart brett #14110e, lys «plantepinne» #f3efe4 og papir #ebe5d6. Aksent Popsicle-rosa #ff7aa8 (mørk #a81d55 på lyst). Fjola har gult #f0b84a (kveldssola i bildet), Marte blått #8cb8e6 (skjorta).
- Spiren i tomme ruter (`spire.svg`) og logoen (`merke.svg`) er tegnet selv.

## Bilder
- `scoop/<id>.webp` for alle 13 sortene (forside-brettet, sortsoversikt, bestilling, kurv, kvittering).
- `folk/fjola.jpg`, `folk/marte.jpg`.
- `pluggbrett-oversikt.jpg` (Unsplash) i «Slik fungerer et slipp».
- `plansjer/skabiosa-1793.webp` ved Scoop-slippet (bare på stor skjerm).
- Ingen AI-bilder. Stilkbildene er ikke brukt.

## Uferdig eller usikkert
- Produktbildene og Fjolas portrett er ikke klarert. Kreditering står i bunnen av forsiden.
- «For bønder» sender til Fjolas og Martes Instagram. Det finnes ingen egen kontaktvei eller e-post, så dette må avklares.
- «Slipp 01/02»-nummereringen og slipp 02 «ikke kunngjort» er mine. Det er ikke bestemt at Marte har neste slipp, og det står heller ikke.
- Ledige plugger viser bare antallet fra tabellen. Andres bestillinger finnes ikke i prototypen, så alle ruter starter ledige.
- Med to selgere i samme kurv blir det to betalinger og to forsendelser. Kurven er laget for én bonde per slipp. Hvordan 79 kr frakt fordeles da, er ikke avklart.
- Vipps-steget er en etterligning uten Vipps' logo. Ingenting sendes.
- I den delte nettleseren tømte en annen fane localStorage for 127.0.0.1:4173 underveis. Det rammer bare testingen, ikke siden.
