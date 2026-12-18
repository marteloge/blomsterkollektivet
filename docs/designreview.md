# Designreview av Plukket

Dato: 2026-12-11. Gjelder mockupen i `design/plukket/` med Newsreader som font.

## Grunnlag og forbehold

- Målt mot det Marte har bedt om: rent og nordisk, bildene bærer uttrykket, brettet har fokus, folk skal tenke «så fint».
- Sett på i Chromium på 1365 × 800 og 390 × 844. Ikke testet på ekte telefon, i Safari eller med skjermleser.
- Jeg har laget mockupen selv. Dette er ikke en uavhengig review.
- Ingen kunder har prøvd den. Funn om hva folk forstår er vurderinger, ikke observasjoner.
- Bilder og tekster er plassholdere og er ikke vurdert.

Alvor: **blokkerer** = bør løses før dette bygges. **bør** = merkbart problem. **pirk** = lite.

## Se forslagene

Knappen «Forslag av/på» nederst på alle sidene i mockupen bytter mellom dagens utgave og forslagene. `?forslag=1` i adressen slår dem på, `?forslag=0` av.

| Funn | Vist med «Forslag på» | Hvor |
|---|---|---|
| 1 Mobil | Pakker og plugger først, brettet under, fast linje nederst | `brett.html` på smal skjerm |
| 2 Kontrast | Mørkere grå `#6A6257` | Alle sider |
| Font | Grotesk på all liten tekst | Alle sider |
| 3 Tomt brett | Hver pakke som eget lite brett. Tomt hovedbrett er én rad | `brett.html` |
| 5 Blek | Kommende slipp i full farge. Planlagt har stiplet ring, ikke blekning | `slipp.html`, `brett.html` |
| 6 Kjøpsknapp | Sum og knapp sitter fast nederst i panelet | `brett.html` på bred skjerm |
| 7 Ord | «betalt», «ikke betalt», «planlagt» overalt | `brett.html`, `slipp.html` |
| 9 Planlegg | Tekstknapp «Planlegg» | `brett.html` |
| 10 Trykkflater | Pluss-knapp 44 × 44, høyere fargefilter | `brett.html` på smal skjerm |

Ikke vist ennå: 4, 8, 11, 12, 13, 14, 15 og pirkene.

Følge av funn 6 som er verdt å se på: på en lav skjerm må pakkene scrolles inne i panelet, fordi sum og knapp tar plassen nederst.

## Blokkerer

### 1. På mobil ligger ingenting å kjøpe på de to første skjermene i et slipp

- Hvor: `brett.html` på 390 px, ny kunde.
- Målt: første størrelsesknapp i en pakke ligger 1223 px ned, første enkeltplugg 1993 px ned. Skjermen er 844 px høy.
- Før det: tittel, ingress, tomt brett, «Brettet er tomt», en grå knapp og liten skrift.
- Forslag: produktene først på mobil. Brettet blir en fast linje nederst («3 plugger · 177 kr · Se brettet») som åpner brettet.

### 2. Sekundærteksten har for lav kontrast

- Hvor: alt som bruker «dus» `#8A8175`. Fargenavn, latinske navn, forklaringer, etiketter. 55 tekster bare på blomstersiden.
- Målt: 3,40:1 på papir, 2,90:1 på kartong, 3,83:1 på hvit. Kravet for vanlig tekst er 4,5:1.
- Dette er trolig også en del av «tynn og utydelig».
- Forslag: `#6A6257` gir 5,33:1 på papir og 4,54:1 på kartong.

### 3. Kunden som bare kjøper en pakke, ser et tomt brett

- Hvor: `brett.html`, etter at Scoop ble låst til pakke og pakkene flyttet under brettet.
- Sett: åtte tomme groper øverst, og det kunden faktisk har kjøpt står som en liten linje under.
- Dette følger av tre valg som hver for seg er riktige: brettet har fokus, pakker vises ikke på brettet, Scoop selges bare i pakke.
- Forslag: vis hver pakke som sitt eget lille brett med blomstene i groper og pakkenavnet over. Da ser kunden hva som hører til hvilken pakke, og blomstene er synlige.

## Bør

### 4. Forsiden viser ingen blomster før man har scrollet

- Målt: første blomst ligger 1320 px ned på skjerm (800 høy) og 1640 px ned på mobil (844 høy).
- Kjent: toppen er en fargeflate inntil videre. Men akkurat nå er det sterkeste ved designet usynlig ved første blikk.

### 5. Blek betyr tre forskjellige ting

- «Planlagt av meg» på brettet, «ikke sluppet ennå» i listen, og «slippet har ikke åpnet» på slippsiden.
- Verst i Maislippet: alle blomstene er bleke, så slippet vi vil at folk skal planlegge ser avslått ut.
- Forslag: blek bare for «ikke sluppet ennå». Kommende slipp vises i full farge. Planlagt får stiplet ring uten blekning.

### 6. Kjøpsknappen faller ut av skjermen på brettsiden

- Hvor: det faste panelet til venstre på `brett.html`, 800 px høy skjerm.
- Målt: plass 776 px. Med to pakker og tre enkeltplugger ender knappen 825 px ned i panelet. Med én rad til på brettet 923 px.
- Da må kunden scrolle forbi hele listen for å nå «Betal».
- Forslag: fest sum og knapp i bunnen av panelet, og la brettet og pakkene scrolle over.

### 7. Samme tilstand har flere navn

- «ny» (forklaringen under brettet), «nye» (summen), «ikke betalt» (slippsiden). Og både «bestilt» og «betalt» for det som er kjøpt.
- Forslag: velg ett ordpar. Mockupen viser «betalt» og «ikke betalt».

### 8. Størrelsesknappene på pakkene sier ikke hva tallet er

- Knappen viser «6» over «414 kr». Ordet «plugger» står ikke.
- Ni like knapper på rad (tre pakker ganger tre størrelser) gir mye å lese for noe som skal være det enkle valget.
- Pakken viser de samme fem blomstene uansett størrelse. Kunden ser ikke hva en pakke på 3 inneholder før den er lagt til.
- Forslag: «3 plugger», «6 plugger», «12 plugger» som valg, én pris og én «Legg til»-knapp, og innholdet for valgt størrelse rett under.

### 9. Planlegg-knappen forklarer seg ikke

- En stiplet pluss ved siden av «kommer i mars». Ingenting sier at den legger sorten i en plan og ikke i bestillingen.
- Forslag: tekstknapp «Planlegg» der sorten ikke er sluppet.

### 10. For små trykkflater på mobil

- Målt på 390 px: pluss-knappen 38 × 38, fargefilteret 22 px høyt, «ta bort» 42 × 20, menylenkene 24 px høye, lenkene nederst 19 px. Anbefalt minimum er 44 × 44.

### 11. Sortssiden gjemmer pris og kjøp

- Prisen står nederst i faktatabellen. Kjøpsknappen står under tabellen igjen.
- For Scoop står det «69 kr per plugg», men sorten kan ikke kjøpes enkeltvis.
- Forslag: pris og knapp rett under beskrivelsen. For sorter som bare selges i pakke: vis pakkene den er med i, med pris.

### 12. «Brettet mitt» i menyen går alltid til Aprilslippet

- En kunde med brett i to slipp har ingen vei til det andre.
- Forslag: en side eller en nedtrekksliste som viser brettene per slipp.

### 13. To venstrekanter

- Målt: logo, meny, fargeflaten og bunnlinjen starter 36 px fra kanten. Alt innhold starter 99 px fra kanten.
- Gir et litt urolig inntrykk når man scroller. Forslag: én kant.

### 14. Merkelapper som ser ut som knapper

- «April», «Mai» og «ettårig» har ramme og avrundede hjørner, akkurat som noe man kan trykke på. De er ikke knapper.
- Grønn og grå «April»/«Mai» forklares ikke.
- Det finnes sju ulike knappeutseender: fylt, ramme, kursiv lenke, rund pluss, firkantet størrelse, understreket «ta bort» og tekstfaner.
- Forslag: merkelapper uten ramme. Tre knappetyper: hovedknapp, sekundær, tekstlenke.

### 15. Hovedhandlingen på forsiden er en tekstlenke

- «Se Aprilslippet» er kursiv tekst med strek under. Det er det eneste man kan gjøre i toppen.

## Pirk

16. Tolv ulike skriftstørrelser, fra 10,5 til 90 px. 15 og 16 px brukes om hverandre til samme type tekst.
17. Blomstersiden går fra overskrift 1 rett til 3. Elleve grupper der flere har bare én sort, så det blir mer overskrift og strek enn innhold.
18. Hovedbildet på sortssiden mangler bildetekst for skjermleser.
19. Fokusmarkeringen er nettleserens standard, en tynn blå strek. Synlig, men passer ikke resten.
20. Knappen sier «Lagre planen» selv om ingenting er endret, og «Ingenting nytt å betale» ser ut som en feil.
21. Høydekolonnen i plantelisten gjør at lange navn brytes på to linjer. Høyden står uansett på sortssiden.
22. Avstanden mellom seksjoner varierer: 52, 56, 96, 104, 110 og 120 px.
23. Forsiden gjentar hele slippsiden. Junislippet uten innhold tar en hel seksjon.

## Det som fungerer

- Frilagte blomster på papir er gjenkjennelig og bærer sidene der de vises.
- Planteliste med pluss er rask å bruke når man velger mange sorter.
- Art og sort gir en ryddig struktur, og artssiden samler dyrkeråd ett sted.
- Priser i grotesk med jevne tall er tydelige: 14,01:1 mot papir.
- Ingen side har horisontal scroll eller ødelagte bilder på noen av breddene.

## Font

Newsreader er valgt til titler. For resten anbefaler jeg:

- Newsreader til titler, sortsnavn og løpende tekst fra 18 px og opp.
- Schibsted Grotesk til all tekst under 17 px: fargenavn, latinske navn, forklaringer, etiketter.

I dag er den små teksten kursiv serif i grå. Det er der den er vanskeligst å lese. Sammen med mørkere «dus» (funn 2) løser det mesteparten av «tynn og utydelig».

## Rekkefølge jeg ville tatt det i

1. Funn 2 og fontanbefalingen. Liten endring, virker på alle sider.
2. Funn 3 og 5. Avgjør hvordan brettet og tilstandene skal se ut.
3. Funn 1 og 6. Hvor brettet og kjøpsknappen står, på mobil og skjerm.
4. Funn 7, 8, 9 og 11. Ord og knapper.
5. Resten.
