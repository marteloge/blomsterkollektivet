# Blomster: art, sort og QR

Status: foreslått 2026-12-10 etter innspill fra Marte. Vist i mockupen, ikke bygget.

Marte foreslo adresser på formen `blomst/<sort>/<farge>`, der både nivået over og den enkelte fargen har egen QR-kode, og nivået over lister alle variantene. Strukturen under er den samme, med botaniske navn på nivåene.

## Begreper

| Botanisk | Eksempel | Det Marte kalte det |
|---|---|---|
| Slekt | *Scabiosa* | |
| **Art** | *Scabiosa atropurpurea*, sørgeskabiosa | «sort» |
| Serie | Scoop | |
| **Sort** (kultivar) | ‘Blackberry Scoop’ | «farge» |

Vi bruker to nivåer: **art** og **sort**.

- **Art** svarer på bekymringen om at `/scabiosa` er for vidt. *Scabiosa atropurpurea* er ettårig, *Scabiosa caucasica* er flerårig. De er to arter og får hver sin side.
- **Sort** er det kunden velger. Fargen er en egenskap ved sorten, ikke et eget nivå. To sorter kan ha samme farge.
- **Form** er hvordan sorten selges: plugg, frø, større plante eller barrot. Se under.
- **Serie** er en merkelapp på sorten. Artssiden grupperer sortene etter serie når det finnes.
- **Slekt** har egen side fra 2026-12-19, og står i adressen i stedet for arten. Se «Adresser».

Hagehybrider uten tydelig art, for eksempel georginer, bruker slektsnavnet på artsnivået.

## Hva som hører til hvor

| Art | Sort | Form |
|---|---|---|
| Latinsk og norsk navn | Sortsnavn og serie | Plugg, frø, plante, barrot |
| Levetid: ettårig, toårig, flerårig | Farge | Pris |
| Høyde, planteavstand, lys | Bilder | Lager og batcher |
| Dyrkeråd | Kort omtale | Slipp, hvis formen selges i slipp |
| Liste over alle sortene | Liste over formene den selges i | |

Dyrkerådene skrives én gang per art og deles av alle sortene.

## Form: plugg, frø, plante, barrot

Fra Marte 2026-12-11: en sort skal ikke være låst til plugg. Samme sort kan senere selges som frø, større plante eller barrot, og vi har snakket om å selge frø og andre ting.

- En sort er planten. En form er varen kunden legger i kurven.
- Pris, lager, batcher og slipp henger på formen, ikke på sorten.
- Sortssiden og QR-koden er de samme uansett form. Siden viser hvilke former sorten finnes i akkurat nå.
- Adressen endres ikke. Formen er et valg på sortssiden, ikke et eget ledd i adressen.
- I dag finnes bare formen plugg. Mockupen viser «Selges som: plugg» på sortssiden.

Dyrkeråd kan trenge et tillegg per form. Å så frø er noe annet enn å plante ut en plugg.

## Bilder

Fra Marte 2026-12-11: hver blomst har et portrett som brukes når man velger i slipp. I tillegg bør det kunne ligge flere bilder, så man ser hele planten og etter hvert pluggen.

| Bilde | Hører til | Brukes | Krav |
|---|---|---|---|
| Portrett | Sort | Slipp, brettet, pakker, lister, sortssiden | Må finnes. Frilagt blomsterhode, tatt rett ovenfra |
| Hele planten | Sort, ellers arvet fra arten | Sortssiden og artssiden | Valgfritt |
| Varen slik den kommer | Form | Sortssiden | Valgfritt. Ett per form: pluggen, frøposen, barroten |
| I bukett eller bed | Sort | Sortssiden | Valgfritt |

- Portrettet er det eneste som må være på plass før en sort kan legges i et slipp. Uten det faller uttrykket i lister og på brettet.
- Mangler et bilde av hele planten på sorten, vises artens. Mange sorter av samme art ser like ut som plante.
- Bildet av varen henger på formen. Da følger det med når en sort får en ny form.
- I mockupen har sortssiden tre bilder å bla mellom: portrett, hele planten og pluggen. Zinnia mangler plantebilde, for å vise et tomt felt.

Portrettene lages etter bildeoppskriften i [design.md](design.md).

I Medusa: portrettet er produktets hovedbilde, resten er produktbilder med en rolle. Hvordan rollen lagres er ikke sjekket.

## Adresser

| Side | Adresse | Eksempel |
|---|---|---|
| Alle blomster | `/blomst` | |
| Slekt | `/blomst/<slekt>` | `/blomst/scabiosa` |
| Sort | `/blomst/<slekt>/<sort>` | `/blomst/scabiosa/blackberry-scoop` |

Endret 2026-12-19 (Marte). Før sto det latinske artsnavnet i adressen (`/blomst/scabiosa-atropurpurea/…`), fordi det er entydig. Det er ikke det folk søker på, og «alle skabiosa» ble spredt på flere adresser. Nå står slekten der, med et ord Marte velger for hver slekt. Arten er et avsnitt på slektssiden med sine egne fakta, så ettårig og flerårig skabiosa står hver for seg på samme side. Se [medusa.md](medusa.md), «Slekt, adresser og søkemotorer».

## QR

- Hver slekt og hver sort har sin egen QR-kode. (Før 2026-12-19: hver art.)
- Koden inneholder adressen direkte. Ingen egen kodetabell.
- Sortskoden følger pluggene. Artskoden passer på brett med blandede sorter, skilt og trykksaker.
- Regel: en adresse som er trykket, endres aldri. Må den endres, legges det inn videresending fra den gamle.
- Siden må fungere godt på mobil. Det er der QR-koden åpnes.

Dette erstatter forslaget om korte koder (`/p/bs01`) fra runde 3. Lesbare adresser er enklere, og sortsnavn endrer seg ikke.

QR-kodene i mockupen er laget med `bunx qrcode -t svg` og peker til adressene over. Sidene finnes ikke ennå.

## I Medusa

Forslag, ikke testet:

- Art = produktkategori. Kategorier kan ligge i nivåer, så slekt kan komme over senere.
- Sort = produkt. Form = produktvariant: plugg, frø, plante, barrot. Starter med én variant, plugg.
- Serie = merkelapp eller samling.
- Levetid og dyrkeråd ligger på kategorien.

## Åpne spørsmål

- Én merkelapp per plugg, eller én per sort på brettet?
- Skal QR-koden også si hvilken batch pluggen kommer fra? Gir sporing ved reklamasjon, men krever etiketter per batch.
- Norske artsnavn må kvalitetssikres. «Sørgeskabiosa» er sjekket mot Planteportalen. Resten i mockupen er ikke sjekket.
- Frø går i vanlig handlekurv, ikke i slipp (bestemt 2026-12-11). Ideene rundt frø står i [fro.md](fro.md).
- Hva med varer som ikke er planter, som redskap eller bøker? De passer ikke under art og sort og trenger et eget sted i butikken.
