# Pluggbilder til toppen på landingssiden

Status: seks bilder levert av Marte 2026-12-15 og satt inn. Bestillingen under står igjen til neste gang.

Toppen på landingssiden viser en rad med ulike plugger som står på samme linje.

## Levert 2026-12-15

Seks bilder laget med ChatGPT, 1086 × 1448 med gjennomsiktig bakgrunn. Originalene ligger i `design/assets/plugg/inn/`.

| Fil | Fra | Ser ut som |
|---|---|---|
| `kimplante.webp` | `p4.png` | Lav plante med tre ovale blad, og røtter som henger under klumpen |
| `rosett.webp` | `p5.png` | Bred rosett av runde blad |
| `flikblad.webp` | `p6.png` | Flikete blad på lange stilker |
| `smalblad.webp` | `p3.png` | Lange, smale blad |
| `tagget.webp` | `p1.png` | Taggete blad, ligner Scoop-pluggen |
| `fjaerblad.webp` | `p2.png` | Fine, fjærdelte blad |

- Navnene beskriver bladene. Jeg vet ikke hvilke planter de er ment å være.
- Hver fil er beskåret til planten og skalert så rotklumpen er 240 piksler bred. I raden blir klumpene da like store, som om pluggene kom fra samme brett.
- Raden går fra lav til høy mot høyre.
- Scoop-pluggen fra 2026-12-11 står ikke i raden. Den står i «Slik fungerer et slipp».

Jeg kan ikke lage slike bilder selv. Jeg har ikke noe verktøy som lager bilder, og tegner jeg dem i kode, blir de tegninger og ikke fotografier. Det jeg gjør, er å skalere dem likt og sette dem inn.

Første forsøk var seks plugger klippet ut av skjermbilder fra Instagram. Marte: ikke gode nok. De er slettet.

## To veier

| Vei | Hvordan | Vurdering |
|---|---|---|
| Egne fotografier | Legg seks til åtte ulike plugger på en hvit plate eller et hvitt ark. Skygge eller overskyet, ikke sol. Ett bilde rett ovenfra, eller ett av hver | Den eneste veien som helt sikkert ikke ser KI-laget ut. Krever at dere har plugger. Fjola eller Marte kan ha noe stående nå, ellers tidligst til våren |
| Bildeverktøy med KI | Samme verktøy som laget den første pluggen, med den som forbilde | Raskest. Den første ble bra, så det går an. Hvert bilde må ses over, se «Kontroll» |

## Bestilling til bildeverktøyet

Last opp `Seedling Plug with Exposed Roots.png` som forbilde hver gang, og be om ett bilde per plante. Da blir lys, vinkel og rotklump like.

Planter som passer til snittblomsthagen, og som ser ulike ut som småplanter:

| Fil | Plante | Slik ser småplanten ut |
|---|---|---|
| `kornblomst.png` | Kornblomst, *Centaurea cyanus* | Smale, grågrønne blad med lett filt, i en løs rosett |
| `ringblomst.png` | Ringblomst, *Calendula officinalis* | Lysegrønne, spadeformede blad, litt klebrige og matte |
| `nigella.png` | Jomfru i det grønne, *Nigella damascena* | Trådtynne, fjærdelte blad, som dill |
| `cosmos.png` | Pyntekorg, *Cosmos bipinnatus* | Høy og tynn, med fint delte blad parvis på stilken |
| `zinnia.png` | Zinnia, *Zinnia elegans* | Kraftig stilk, ovale blad parvis, tydelige bladnerver |
| `lovemunn.png` | Løvemunn, *Antirrhinum majus* | Opprett, med små, smale, blanke blad parvis |
| `solhatt.png` | Solhatt, *Rudbeckia hirta* | Lav rosett av ovale, hårete blad |

Teksten under kan limes rett inn. Bytt ut det som står i klammer.

```
Use the attached photo as the exact style reference.

Make a photograph of one single plug plant: a young [PLANT NAME, LATIN NAME]
seedling with its root ball, removed from a 104-cell plug tray.
The seedling has [LEAF DESCRIPTION FROM THE TABLE].

Match the reference exactly:
- straight side view, camera level with the plant
- soft, even daylight, no hard highlights
- pure white background, no shadow on the background, no surface
- the root ball has the same shape and size as in the reference:
  a slightly tapered plug of dark peat with fine white roots along the sides
- the whole plant in frame with margin on all sides, nothing cropped
- portrait format, at least 1500 x 2000 pixels

It must look like an ordinary product photo taken by a grower, not an illustration:
- natural, slightly uneven leaves; one leaf may be bent, nibbled or yellowing
- loose crumbs of peat on the root ball, roots of uneven thickness
- real leaf texture and veins, no waxy or glossy surfaces
- no symmetry, no perfect arrangement, no extra plants
- no pot, no tray, no label, no text, no hands
```

## Kontroll før et bilde brukes

Kast bildet hvis noe av dette stemmer:

- Bladene er blanke, like store eller speilvendte av hverandre.
- Røttene ser ut som tråder lagt utenpå, eller ligger i et jevnt mønster.
- Bladformen passer ikke planten. En kornblomst med brede blad er feil, og de som dyrker ser det.
- Rotklumpen har en annen form eller størrelse enn på forbildet.
- Bakgrunnen er ikke helt hvit, eller planten kaster skygge.
- Noe er kuttet av kanten.

## Levering

- Legg filene i `design/assets/plugg/inn/`, som PNG.
- Jeg klipper dem ut med `tools/frilegg`, skalerer dem så rotklumpene blir like brede, og setter dem på rad fra lav til høy.
- Feltet i toppen er allerede laget for raden. Hver plugg har to tall: venstre kant og bredde.

## Det som må avklares

- Bilder laget med KI er merket som det i selve filen. Om dere vil si det på siden, er deres valg. Se forbeholdene om KI-bilder i [venteliste.md](venteliste.md).
- Raden viser planter vi ikke selger ennå. Første slipp er bare Scoop. Skal toppen bare vise det som finnes i butikken, holder det med Scoop-pluggen til flere slipp er bestemt.
