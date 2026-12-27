# Runde 14: innholdet i de fire e-postene

Alle tre forslagene tegner de samme fire e-postene med den samme teksten, så bare designet skiller dem. Ordlyden er den koden sender i dag (`design/epostoversikt/eposter/*.txt`), med navn og tall byttet til det under.

Ekte: Blomster i Byen (Marte, Stavanger), droppet Scoop med 13 sorter skabiosa som pluggplanter, og navnene på sortene. Funnet på: kunden, beløpene, prisene, datoene, bestillingsnummeret, kurset, org.nr. og e-postadressene.

## 1. `apent.html`: Droppet er åpent, til en følger

- Fra: Blomster i Byen via Blomsterkollektivet. Svar går til bonden.
- Emne: Scoop er åpent hos Blomster i Byen
- Forhåndstekst: Blomster i Byen har åpnet Scoop. Bestill før 31. januar.
- Øverst til høyre, smått: Velg hva du får · Meld av
- Over tittelen: Blomster i Byen · Marte, Stavanger
- Tittel: Scoop er åpent
- Tekst: Blomster i Byen har åpnet Scoop. Bestill før fristen.
- Bondens tekst om droppet: Tretten sorter skabiosa som pluggplanter, klare til å plantes ut i april.
- Fakta: Frist 31. januar · Sendes April 2027 · Frakt 79 kr
- Knapp: Se droppet
- Bunn: Du får denne e-posten fordi du følger Blomster i Byen. · Få ikke flere e-poster om Blomster i Byen · Velg hva du får · Blomsterkollektivet, markedsplassen for blomsterbønder

## 2. `kvittering.html`: Kvittering, til kunden

- Fra: Blomster i Byen via Blomsterkollektivet. Svar går til bonden.
- Emne: Kvittering for bestilling 1042 fra Blomster i Byen
- Forhåndstekst: Du har betalt 711,70 kr. Scoop sendes April 2027.
- Over tittelen: Kvittering
- Tittel: Takk for bestillingen, Kari
- Tekst: Blomster i Byen har fått bestillingen din fra droppet Scoop. Pluggene er satt av til deg.
- Fakta: Bestilling nr. 1042 · Dato 28. desember 2026 · Betalt 711,70 kr med Visa som slutter på 0007 · Sendes April 2027
- Det du har kjøpt:
  - Banana Scoop, 6 plugger × 37,00 kr, 222,00 kr
  - Candy Scoop, 6 plugger × 37,00 kr, 222,00 kr
  - Lavender Scoop, 6 plugger × 37,00 kr, 222,00 kr
  - 18 plugger 666,00 kr
  - Mengderabatt 5 % −33,30 kr
  - Frakt 79,00 kr
  - Totalt betalt 711,70 kr
  - Herav merverdiavgift 25 % 142,34 kr
- Boks «Avbestilling»: Du kan avbestille gratis fram til fristen søndag 31. januar 2027 kl. 23.59. Skriv til Blomster i Byen, så får du pengene tilbake innen 14 dager. Etter fristen er bestillingen bindende. / Levende planter har ikke angrerett (angrerettloven § 22 b).
- Boks «Sendes til»: Kari Nordmann, Storgata 12, 4013 Stavanger
- Knapp: Se bestillingen
- Lenker: Skriv til Blomster i Byen · Vilkårene du godtok
- Selger: Bonde Blomster i Byen · Foretak Blomster i Byen · Org.nr. 000 000 000 MVA · Adresse Stavanger · E-post marte@eksempel.no
- Under selgeren: Du har kjøpt av Blomster i Byen. Blomsterkollektivet er markedsplassen og tok imot bestillingen for bonden. Betalingen gikk gjennom Stripe, rett til Blomster i Byen.
- Bunn: Dette er kvitteringen for kjøpet ditt. Den kommer alltid, uansett hva du har valgt om e-post. · Kjøpsvilkår · Personvern · Blomsterkollektivet, markedsplassen for blomsterbønder

Kan ikke fjernes eller gjemmes: tabellen med linjer og summer, merverdiavgiften, boksen om avbestilling og angrerett, selgeren, og bunnen. Kvitteringen må også ha plass til et gult felt øverst: «Testbetaling. Ingen penger trekkes.» (vises ikke i skissen).

## 3. `pamelding.html`: Du er påmeldt, til kunden

- Fra: Blomster i Byen via Blomsterkollektivet. Svar går til bonden.
- Emne: Du er påmeldt: Fra plugg til bukett
- Forhåndstekst: Du er påmeldt Fra plugg til bukett hos Blomster i Byen.
- Over tittelen: Blomster i Byen
- Tittel: Fra plugg til bukett
- Tekst: Du er påmeldt Fra plugg til bukett hos Blomster i Byen. / Kan du ikke komme likevel? Meld deg av med lenken under, så kan noen andre få plassen.
- Fakta: Når Lørdag 10. april kl. 10–14 · Hvor Blomster i Byen, Stavanger · Påmeldt 2 plasser, på Kari Nordmann · Pris 650 kr
- Knapp: Se eller meld av påmeldingen
- Lenker: Skriv til Blomster i Byen · Veibeskrivelse
- Tekst: Har du spørsmål, kan du svare på denne e-posten. Da kommer svaret til Blomster i Byen.
- Bunn: Du får denne e-posten fordi du er påmeldt Fra plugg til bukett hos Blomster i Byen. · Blomsterkollektivet, markedsplassen for blomsterbønder

## 4. `ny-bestilling.html`: Ny bestilling, til bonden

- Fra: Blomsterkollektivet. Alltid i Blomsterkollektivets utseende.
- Emne: Ny bestilling i Scoop: nr. 1042
- Forhåndstekst: Kari Nordmann har bestilt 18 plugger fra droppet Scoop.
- Over tittelen: Scoop
- Tittel: Ny bestilling fra Kari Nordmann
- Tekst: Kari Nordmann har bestilt 18 plugger fra droppet Scoop og betalt med kort.
- Bestillingen: de samme linjene og summene som i kvitteringen
- Pengene: Kunden betalte 711,70 kr · Andelen til Blomsterkollektivet −21,80 kr · Du får, før Stripes gebyr 689,90 kr
- Smått: Stripe trekker gebyret sitt selv: 2,4 % og 2 kr for et norsk kort, og 25 % mva på gebyret. Kort fra land utenfor EØS koster mer.
- Tekst: Pengene betales ut til kontoen din når du har merket bestillingen sendt.
- Boks «Sendes til»: Kari Nordmann, Storgata 12, 4013 Stavanger
- Knapp: Se bestillingene i Scoop
- Bunn: Du får denne e-posten fordi du har en bondekonto i Blomsterkollektivet. · Blomsterkollektivet, markedsplassen for blomsterbønder

## 5. `apent-bonde.html`: samme e-post som 1, for en bonde med eget utseende

Blom i Vase (Fjola, Klepp) har egne farger og logo på siden sin. E-posten bruker dem: bunn `#FCE9EE`, titler og knapp `#8F2D56`, logoen `../bilder/logo-blom-i-vase.png`. Ellers samme innhold, med «Blom i Vase» og «Fjola, Klepp». Forslaget skal vise hva som følger bonden, og hva som alltid er Blomsterkollektivets.
