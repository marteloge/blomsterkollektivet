# Konsept

## Hva

En felles nettbutikk der Marte og Fjola (Blom i vase) selger pluggplanter. Hver driver sitt eget brand. Butikken er et testprosjekt under arbeidsnavnet Blomsterkollektivet.

Sortimentet er pluggplanter til snittblomsthagen:

- Planter vi henter inn. Scoop-serien av *Scabiosa atropurpurea* fra Danziger var utgangspunktet.
- Planter vi driver frem selv, ettårige og flerårige.

Scoop er én serie blant flere, ikke det butikken handler om.

Vi starter med plugger. På sikt kan samme sort selges som frø, større plante eller barrot, og butikken kan få andre varer. Modellen skal ikke låse en sort til plugg, se [blomster.md](blomster.md). Ideene for frø står i [fro.md](fro.md).

Retning fra Marte 2026-12-11: «blomsterbønder». Godkjente bønder har egen bruker. Den som har et slipp, pakker, står ansvarlig og får betalingen. Godkjente bønder kan også annonsere stilker til blomsterbutikker. Se [blomsterbonder.md](blomsterbonder.md). Ikke tegnet eller bygget.

## Krav

1. **Slipp.** Plugger slippes i puljer. Hvert slipp har en sendedato. Scoop-serien sendes i et slipp i slutten av april sammen med andre sorter. Se [slipp.md](slipp.md).
2. **Forhåndsbestilling.** Vi lanserer det vi skal bestille inn før plantene finnes. Kunden bestiller og får plantene når slippet sendes.
3. **Fyll på frem til pakking.** Så lenge brettet ikke er startet for pakking, kan kunden legge til plugger selv. Kunden betaler bare for de nye plantene, ikke ny frakt. Ingen manuell håndtering hos oss.
4. **Planlegg.** Kunden kan planlegge hva hun vil ha fra et slipp som ikke har åpnet, på det slippets egen side. Et åpent slipp viser bare det som er sluppet.
5. **Ferdige pakker og enkeltplugger.** Kuraterte pakker på 3, 6 og 12 for dem som ikke vil velge sort for sort, og enkeltplugger for dem som vil. Se [slipp.md](slipp.md).
6. **Blomstersider med QR.** Egen side per art og per sort, på `/blomst/<art>/<sort>`. Arten lister alle sortene. QR-kode på pluggene peker dit. Se [blomster.md](blomster.md).
7. **Plantedetaljer.** Farge og andre egenskaper per plante (høyde, blomstring, bruk). Farge brukes til filtrering.
8. **Batcher med fordelingsnøkkel.** Hvert brett merkes med hvem som har produsert det. Grunnlag for oppgjør mellom bønder i et felles slipp. Se [batch-og-fordeling.md](batch-og-fordeling.md). Opprinnelig skulle produsenten være skjult for kunden. Med bonden som selger må hun stå på slippet, se [blomsterbonder.md](blomsterbonder.md).
9. **Rent, nordisk design** der bildene bærer uttrykket. Se [design.md](design.md).

## Plattform

Medusa, valgt fordi krav 2, 3 og 5 trenger egen funksjonalitet. Se [medusa.md](medusa.md).

## Scoop-serien

Sorter på Danzigers side per 2026-12-10 ([kilde](https://www.danzigeronline.com/series_cut_flowers/scoop/)): Banana, Blackberry, Blueberry, Candy, Coconut, Dark Cherry, Lavender, Marshmallow Improved, Mascarpone, Milky, Raspberry Ripple, Raspberry, Red Apple, Red Velvet, Sweet Cherry. I tillegg Focal Scoop og Bon Bon Scoop som egne typer.

Hvilke vi faktisk tar inn er ikke bestemt.

## Åpne spørsmål

Disse må avklares før bygging. De to første er ikke tekniske og bør tas med regnskapsfører og Mattilsynet.

- **Hvem er selger?** Retning fra Marte: den bonden som har slippet. Da går betalingen rett til henne, og kunden må se hvem det er. Ikke avklart for et slipp to lager sammen, og ikke for frø. Se [blomsterbonder.md](blomsterbonder.md).
- **Import.** Tas senere. Hvilke krav gjelder for import av plugger (registrering som importør, plantesunnhetssertifikat)? Er videresalg av Scoop-plugger til privatkunder dekket av avtalen med leverandøren? Sortene er beskyttet.
- **Betaling ved forhåndsbestilling.** Vi ønsker å trekke ved bestilling. Om vi kan, er ikke avklart. Se [betaling.md](betaling.md).
- **Betalingsløsning.** Vipps, kort, Klarna? Henger sammen med punktet over.
- **Frakt.** Posten/Bring, henting, begge? Hvor i landet sender vi levende planter?
- **Endre bestilling.** Kun legge til, eller også fjerne og bytte? Fjerning betyr refusjon og frigjort lager.
- **Minstekjøp.** Minste antall plugger per pakke?
- **Konto.** Må kunden logge inn for å legge til, eller holder en lenke i ordrebekreftelsen?
