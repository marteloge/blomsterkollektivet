# Frø

Status: ideer fra Marte 2026-12-11. Ikke tegnet, ikke bygget. Plugger kommer først.

## Det Marte har sagt

- Frø legges i handlekurven som vanlig. De går ikke i slipp.
- I stedet for brettet: kurven viser blomstene fra frøposene på en fin måte, så man ser hva man har mens man velger.
- Plukk og miks: kunden setter sammen sitt eget utvalg av frøposer.
- Kanskje to størrelser, liten og stor pose. Små dyrkere vil ofte bare ha 10 til 40 frø, og frø er ferskvare.
- Pakkepris på plukk og miks, for eksempel «10 små poser for X kr».

## Hva det betyr for modellen

Frø er en **form** av en sort, på linje med plugg. Se [blomster.md](blomster.md).

| Nivå | Plugg | Frø |
|---|---|---|
| Sort | ‘Blue Boy’ | ‘Blue Boy’ |
| Form | Plugg | Frø |
| Størrelse | Én | Liten pose, stor pose |
| Selges i | Slipp, på brettet | Vanlig handlekurv |
| Sendes | Samlet på slippets dato | Når det bestilles |

- **Størrelse er et nytt ledd under form.** For plugg finnes bare én. For frø finnes to. Hver størrelse har egen pris og eget lager.
- **Sortssiden er den samme.** Kunden ser at ‘Blue Boy’ finnes som plugg i Aprilslippet og som frø i liten og stor pose.
- **To måter å handle på i samme butikk:** brettet for det som går i slipp, og en vanlig handlekurv for det som sendes med en gang. Det er den største følgen, og den må tegnes før noe bygges.
- **Ferskvare:** frø bør ha årgang eller pakkedato. Batchene vi allerede har tenkt på for plugger passer til det: én batch per sort, form og størrelse, med år. Da virker fordelingen mellom oss også for frø.

## Plukk og miks

Regelen er «velg N poser av en bestemt størrelse, betal en fast pris».

- Kurven vises som poser lagt på bordet, ikke som et brett. Hver pose har blomstens portrett og navn.
- Liten pose er smal og hvit. Stor pose er bredere og i kraftpapir, så man ser forskjellen uten å lese.
- Antallet står alltid på samme sted, nederst på posen: «2 × liten». Flere av samme pose er én pose med høyere tall.
- Kryss øverst til høyre tar posen ut. Det vises når man holder over posen, og alltid på mobil.
- Trykk på en pose, eller på en sort i listen, åpner et vindu med mer om sorten: tekst, farge, høyde, planteavstand og antall per størrelse med pluss og minus. Derfra går det lenke til sortens egen side.
- I listen har hver sort to linjer, liten og stor, med frøantall, pris og samme runde pluss som pluggene. Under navnet står farge, høyde og en setning om arten.
- En linje over posene teller mot pakkeprisen: «7 av 10 små poser. 3 til, så koster ti 290 kr.»
- Skisset i mockupen: [`../design/plukket/fro.html`](../design/plukket/fro.html). Priser, antall frø og pakkepris der er funnet på.
- Prisen er en regel på kurven, ikke et eget produkt. Ordren består fortsatt av enkeltposer, så lager og fordeling telles per sort.
- Hva som skjer med pose nummer elleve må bestemmes: full pris, eller starter den på en ny tier?

I Medusa: størrelse blir et valg på produktet, så en variant er «frø, liten pose». Om tilbudsmodulen kan gi fast pris for N varer fra et utvalg er ikke sjekket.

## Filter

Marte 2026-12-11: frø må vi jobbe en del med, og vi bør ha mer filter.

Frøsiden hadde bare farge. Nå har den fire felt, vist som valg man slår av og på:

| Felt | Valg | Hentes fra |
|---|---|---|
| Farge | Røde, rosa, lilla, blå, lyse, varme | Sorten |
| Levetid | Ettårig, flerårig | Arten |
| Høyde | Under 60 cm, 60 til 90 cm, over 90 cm | Artens høyde |
| Passer til | Lett å lykkes med, kan sås rett ute, bier og humler, tørking | Arten. Funnet på i skissen |

- Innen et felt holder det at ett valg treffer. På tvers må alle felt treffe. «Blå» og «rosa» gir begge fargene, «blå» og «flerårig» gir bare blå stauder.
- Under feltene står hvor mange som er igjen, og «Nullstill».
- På mobil ligger feltene bak en «Filter»-knapp som viser hvor mange valg som er på.
- Det samme filteret brukes på bondens side for stilker, se [stilker.md](stilker.md). Slippene og blomsterlisten har fortsatt bare farge.

Andre felt som kan være nyttige, men som krever data vi ikke har: såtid, blomstringstid, holdbarhet i vase, duft.

Hva mer som må gjøres med frø er ikke avklart.

## Åpne spørsmål

- Hvor mange frø er det i liten og stor pose? Likt for alle arter, eller etter frøstørrelse?
- Gjelder plukk og miks bare små poser, eller også store?
- Hvilke antall gir pakkepris: 5, 10, 20?
- Kan en frøpose legges på et brett og sendes med et slipp, så kunden slipper to frakter? Marte har sagt vanlig handlekurv. Dette er et mulig tillegg, ikke et krav.
- Hvor lenge selger vi en årgang, og hva gjør vi med det som er igjen?
- Krav til merking og salg av frø er ikke undersøkt.
