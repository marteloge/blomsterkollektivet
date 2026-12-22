# Regler, skatt og fakturering for Blomsterkollektivet

Research per 21.12.2026. Ikke juridisk rådgivning. Hver påstand er merket:

- **[lest]** = lest i primærkilden (URL rett ved).
- **[søk]** = fra søk eller sekundærkilde, ikke kontrollert i primærkilde.
- **[slutning]** = min tolkning av kildene. Må bekreftes av jurist/regnskapsfører.

Forutsetning: Blomsterkollektivet AS (norsk AS) driver plattformen. Bonden er selger. Kunden og bonden er i samme land.

---

## 1. Betalingstjenester (PSD2): når trengs konsesjon?

### Kort svar

Tar plattformen imot kundens penger og betaler dem videre til bonden, er det en konsesjonspliktig betalingstjeneste. Handelsagentunntaket er smalt og løser det neppe for en markedsplass. Bruk en lisensiert betalingstilbyder som tar imot og holder pengene og betaler bonden direkte.

### Regler og kilder

| Tema | Hva gjelder | Kilde |
|---|---|---|
| Konsesjonsplikt | Betalingstjenester krever tillatelse (finansforetaksloven § 2-3). «Overføring eller mottak av betalingsmidler uten kontoavtale» er en betalingstjeneste (finansavtaleloven § 1-5 første ledd bokstav f). Sentralt moment: om foretaket «har rådighet over andres midler». **[lest]** | https://www.finanstilsynet.no/tillatelser/betalingsforetak |
| Handelsagentunntaket i Norge | Finansforetaksforskriften § 1-7 bokstav b: unntak for betaling «gjennom en handelsagent som har fullmakt til å forhandle eller inngå avtale om salg eller kjøp … på vegne av enten betaleren eller betalingsmottakeren». **[lest]** | https://lovdata.no/forskrift/2016-12-09-1502/§1-7 |
| Finanstilsynets praksis (Ski-VM 2025) | Ski-VM tok imot betaling via terminaler for lokale matselgere og skulle betale videre minus provisjon. Selgerne solgte for egen regning og risiko. Finanstilsynet: dette var konsesjonspliktig «mottak av betalingsmidler uten kontoavtale». At terminalleverandøren (Verifone) hadde konsesjon hjalp ikke, fordi Ski-VM selv holdt pengene og betalte videre. En egen konto ville heller ikke vært nok; det kreves klientkonto, og den får bare foretak med plikt til å holde midler adskilt. Finanstilsynet varsler politianmeldelse i lignende saker. Løsningen er «avtale med et foretak med konsesjon som kunne håndtert innbetalingene». **[lest]** | https://www.finanstilsynet.no/contentassets/177a99188e8f4b4993f7a849e09ce743/angaende-betalingstjenester-under-ski-vm-i-trondheim-2025.pdf |
| EUs tolkning (EBA Q&A 2020_5355) | En B2C-plattform kan bare bruke unntaket hvis den har fullmakt fra mottakeren til å forhandle eller inngå salget, og ikke også handler for betaleren. Tilsynet vurderer hver forretningsmodell konkret. Bakgrunnen nevner nettopp plattformer som tar betalt før levering og betaler selgeren etterpå. **[lest]** | https://www.eba.europa.eu/single-rule-book-qa/qna/view/publicId/2020_5355 |
| Danmarks tolkning (Finanstilsynet DK 2022) | Unntaket skal tolkes snevert. Plattformen må være reell handelsagent («selvstændigt og vedvarende» for selgeren, provisjon, fullmakt til å forhandle eller inngå avtale). Enkeltstående salg er ikke «vedvarende». Gebyr for betalingsformidling er ikke provisjon. De fleste som spør, faller utenfor. Danmark nevner også en egen vei: fullmakt til å *motta betaling* på selgerens vegne, slik at kunden betaler med frigjørende virkning. Da bærer selgeren risikoen. **[lest]** | https://cdn.finanstilsynet.dk/finanstilsynet/Media/638423809956095564/Vejledende_udtalelse_handelsagenter.pdf |
| Norsk veiledning om markedsplasser | Ikke funnet. Søkte på finanstilsynet.no («handelsagent», «markedsplass»). Fant Ski-VM-saken og klagesaker om § 1-7 bokstav k (begrenset nettverk), men ingen veiledning om markedsplasser. **[søk]** | https://www.finanstilsynet.no/nyhetsarkiv/nyheter/2025/betalingstjenester-under-ski-vm-i-trondheim-2025 |
| Egen tillatelse | «Begrenset tillatelse» som betalingsforetak for pengeoverføring er mulig når volumet er under 5 mill. kr i snitt per måned. Den gjelder bare i Norge, og alle krav til betalingsforetak gjelder ellers. **[lest]** | https://www.finanstilsynet.no/tillatelser/betalingsforetak |

### Hvorfor Stripe Connect, Dintero, Adyen o.l. løser det

- Med en lisensiert betalingstilbyder er det tilbyderen som tar imot pengene, holder dem adskilt og betaler bonden. Plattformen gir bare instrukser og kommer aldri i besittelse av midlene. Det er dette Finanstilsynet peker på i Ski-VM-brevet. **[lest]**
- Felle: hvis tilbyderen betaler alt inn på plattformens egen konto og plattformen betaler bøndene, er det samme situasjon som i Ski-VM. Bonden må selv være kunde hos tilbyderen (KYC/«connected account»), og utbetalingen må gå fra tilbyderen til bonden. **[slutning, basert på Ski-VM-brevet]**
- Hvilke selskaper som har hvilken lisens, er ikke kontrollert her (se rapportene til StripeConnectNorden og BetalingAlternativer).

### PSD3 og PSR: hva endres, og status

| | |
|---|---|
| Status | Europaparlamentet vedtok PSR og PSD3 15.12.2026. Ikrafttredelse 20 dager etter kunngjøring i EU-tidende. Det meste skal gjennomføres innen 21 måneder. **[lest]** https://www.europarl.europa.eu/news/en/press-room/20261210IPR49330/new-eu-payment-rules-for-better-protection-against-fraud-and-hidden-fees |
| Når PSR gjelder | 21 måneder etter ikrafttredelse. Artikkel 51 og 58 etter 27 måneder. **[lest]** i Rådets tekst 8543/1/26 REV 1: https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1/en/pdf . Underskrevet 16.12.2026 ifølge https://paymentslaw.eu/compare/history/ **[søk]**. Realistisk gjelder PSR i EU tidligst høsten 2028. **[slutning]** |
| Handelsagentunntaket strammes inn | PSR art. 2(3)(c): agenten må ha fullmakt «solely on behalf of the payer or solely on behalf of the payee, but not both», og avtalen må gi agenten «actual scope to negotiate … or to conclude». Fortalen (10) sier at dette gjelder «regardless of whether or not the commercial agent is in the possession of client’s funds». Markedsplasser som opptrer for både kjøper og selger uten at noen kan forhandle, faller utenfor unntaket. EBA skal lage retningslinjer innen 12 måneder. **[lest]** samme Rådsdokument |
| Plattformansvar ved svindel | Plattformer som får vite om svindelinnhold og ikke fjerner det, kan bli ansvarlige overfor banker som har refundert kunder. **[lest]** EP-pressemeldingen over |
| Norge | PSD3/PSR er EØS-relevante og må tas inn i EØS-avtalen og norsk rett. Tidspunktet er ikke funnet. **[slutning]** |

### Hva betyr det for oss

- Vi skal ikke ta imot kundens penger på egen konto, heller ikke kortvarig, og heller ikke på en «separat konto». Det er kjernen i Ski-VM-saken.
- Vi bør ikke bygge på handelsagentunntaket. Det er uklart i Norge i dag og blir strengere med PSR.
- Velg en tilbyder der bonden er egen kunde (connected account / split payout) og pengene går direkte fra tilbyderen til bonden. Plattformgebyret trekkes av tilbyderen.
- Forhåndssalg måneder før levering betyr at pengene står lenge. Da er det enda viktigere at de står hos en lisensiert aktør med sikring av klientmidler.

---

## 2. Rapportering fra plattformer (DAC7 og norsk DPI)

### Kort svar

- **Norge:** Rapporteringsplikten gjelder fra inntektsåret 2026, men bare for utleie av fast eiendom, utleie av transportmidler og personlige tjenester. **Salg av varer (planter, frø, stilker) er ikke omfattet.** Kurs etter fast timeplan er også unntatt.
- **Sverige, Danmark, Finland:** DAC7 har gjeldt siden 2023 og omfatter salg av varer. En norsk plattform med selgere i EU er en «non-Union platform operator» og må registrere seg og rapportere i ett EU-land.

### Norge (skatteforvaltningsloven § 7-11, «Digital plattforminformasjon»)

| Tema | Innhold | Kilde |
|---|---|---|
| Lov og ikrafttredelse | Ny § 7-11 «Salg av tjenester og utleie gjennom digitale plattformer», i kraft 1.1.2026. **[lest]** | https://lovdata.no/dokument/LTI/lov/2025-06-20-64 |
| Omfang | Bare utleie av fast eiendom, utleie av transportmidler og personlige tjenester. «Den frivillige delen av standarden som gjelder salg av varer, skal ikke implementeres.» **[lest]** | https://www.skatteetaten.no/bedrift-og-organisasjon/rapportering-og-bransjer/tredjepartsopplysninger/andre-bransjer/digital-plattforminformasjon-dpi/veiledning-for-digital-plattforminformasjon-dpi |
| Kurs | Unntatt: «forhåndsplanlagte gruppeaktiviteter, som språkklasser, guidede byturer eller treningsøkter som tilbys etter en fastsatt timeplan». Rapportpliktig er tids- eller oppgavebasert arbeid på forespørsel fra en bestemt kjøper, for eksempel undervisning eller hagearbeid. Budtjenester og leveringstjenester er nevnt som personlige tjenester. **[lest]** | samme |
| Hva samles inn (når plikten gjelder) | Person: navn, primæradresse, fødselsnummer/D-nummer, TIN og utstederland, fødselsdato. Enhet: navn, adresse, org.nr., TIN. Kontonummer for utbetaling. Per kvartal: antall salg, vederlag, og gebyr/provisjon/skatt plattformen har trukket. **[lest]** | samme |
| Frister | Rapport innen 31. januar året etter. Første frist for nye selgere er 31.1.2027, for eksisterende selgere 31.1.2028. Selgeren skal få kopi innen samme frist. **[lest]** | samme |
| Ingen beløpsgrense for varer | Grensen på 30 salg / 2 000 euro gjelder bare varer, og varer er ikke med i Norge. **[slutning]** | — |

### Sverige, Danmark, Finland (DAC7, direktiv (EU) 2021/514)

| Tema | Innhold | Kilde |
|---|---|---|
| Ikrafttredelse | DAC7 i kraft 1.1.2023. Omfatter utleie av fast eiendom, personlige tjenester, salg av varer og utleie av transportmidler. **[lest]** | https://taxation-customs.ec.europa.eu/taxation/tax-transparency-cooperation/administrative-co-operation-and-mutual-assistance/dac7_en |
| Plattform utenfor EU | Plattformoperatører utenfor EU som driver i Unionen, må registrere seg og rapportere i ett EU-land. **[lest]** samme. Revenue (Irland): en ikke-EU-operatør må registrere seg innen utgangen av måneden etter første formidling. Lettelse gjelder bare når Kommisjonen har funnet hjemlandets regler likeverdige («switch-off»). **[lest]** | https://www.revenue.ie/en/companies-and-charities/international-tax/aeoi/dac7/registration.aspx og https://www.revenue.ie/en/companies-and-charities/international-tax/aeoi/dac7/non-union-platform-operators.aspx |
| Gjelder dette oss? | Norge rapporterer ikke varesalg. En norsk plattform som formidler varesalg fra svenske, danske eller finske bønder, får derfor trolig ikke lettelse og må registrere seg i et EU-land. Med eget datterselskap i landet rapporterer datterselskapet der. **[slutning]** | — |
| Småselger-unntak | En selger er unntatt når plattformen har formidlet **færre enn 30** varesalg **og** samlet vederlag **ikke over 2 000 euro** i året. Overstiges én av grensene, skal selgeren rapporteres. **[lest]** | https://info.skat.dk/data.aspx?oid=2365753 og https://www.vero.fi/en/individuals/tax-cards-and-tax-returns/income/earned-income/selling-goods-and-services-on-a-digital-platform/ |
| Betyr for våre bønder | Et dropp på 5 000–50 000 kr ligger normalt over 2 000 euro, så nesten alle aktive bønder blir rapportpliktige. **[slutning]** | — |
| Data fra selger (FI) | Person: navn, adresse, fødselsdato, TIN og utstederland, mva-nummer hvis det finnes. Enhet: navn, adresse, foretaks-ID, TIN, mva-nummer. Rapporten inneholder kontonummer, samlet vederlag, gebyr/provisjon og eventuell skatt som er holdt tilbake. Plattformen sender to påminnelser og kan deretter stenge kontoen eller holde tilbake utbetaling. **[lest]** | vero.fi-lenken over |
| Frist (SE) | Kontrolluppgifter KU91 (varesalg) leveres senest 31. januar året etter, bare som XML-fil. En operatør utenfor EU trenger et svensk organisasjonsnummer som begynner med 502. **[lest]** | https://www.skatteverket.se/foretag/skatterochavdrag/kontrolluppgifter/kontrolluppgifterfranplattformsoperatorerku90ku91ku92ochku93.4.21e4ba96188260715e3109.html |
| Endring på vei | Rådet ble enige 11.12.2026 om en «DAC recast»: fra 1.1.2030 heves grensen for varesalg. Europaparlamentet uttaler seg i første halvår 2027. **[lest]** https://taxation-customs.ec.europa.eu/news/commission-welcomes-council-agreement-recast-directive-administrative-cooperation-dac-2026-12-11_en . Ny grense 3 000 euro og ingen grense på antall salg **[søk]**, https://policyquant.com/news/eu-ecofin-dac-recast-online-seller-threshold-3000-euros-2026/ |

### Hva betyr det for oss

- **Norge nå:** Ingen rapportering for plante-, frø- og stilkesalg. Tar vi betalt for personlige tjenester på bestilling (for eksempel individuell rådgivning eller gårdsbesøk), kan de bli rapportpliktige. Kurs med fast dato og timeplan er unntatt.
- **Norden senere:** Datamodellen bør fra start ha felt for TIN/fødselsnummer, fødselsdato, org.nr., mva-nummer, kontonummer og gebyr per kvartal. Da blir DAC7 en eksport og ikke en ombygging.
- Velg en betalingstilbyder som allerede samler inn KYC- og TIN-data, og sjekk om den kan levere DAC7-grunnlag.

---

## 3. Mva på plattformens gebyrer (provisjon, droppavgift, abonnement)

### Kort svar

| Kunde | Mva på gebyret | Hvem betaler mva til staten | Kilde |
|---|---|---|---|
| (a) Norsk mva-registrert bonde | 25 % norsk mva. Bonden har fradrag. | Plattformen | mval. § 3-1 og § 2-1 **[lest]** https://lovdata.no/dokument/NL/lov/2009-06-19-58 |
| (b) Norsk bonde under 50 000 kr | 25 % norsk mva. Bonden har **ikke** fradrag, så mva blir en reell kostnad. | Plattformen | samme **[slutning]** |
| (c) Svensk/dansk/finsk næringsdrivende **med** mva-nummer | Ingen norsk mva: fjernleverbar tjeneste til mottaker utenfor Norge er fritatt (mval. § 6-22 annet ledd **[lest]**). Kunden beregner svensk/dansk/finsk mva selv etter omvendt avgiftsplikt (B2B-hovedregelen i mva-direktivet art. 44/196). | Kunden | mva-direktivet: kjent regel, artikkelteksten ikke åpnet (EUR-Lex svarte tomt) **[søk]** |
| (d) Svensk/dansk/finsk småbonde **uten** mva-nummer | Ingen norsk mva (§ 6-22). I EU kan selgeren behandle en kunde som ikke oppgir mva-nummer, som ikke-avgiftspliktig (forordning 282/2011 art. 18(2) **[lest]**). Da skal svensk/dansk/finsk mva betales av plattformen gjennom OSS-ordningen for selgere utenfor EU. | Plattformen (non-Union OSS) | https://eur-lex.europa.eu/eli/reg_impl/2011/282/oj/eng og https://vat-one-stop-shop.ec.europa.eu/one-stop-shop/declare-and-pay-oss_en |

### Detaljer

- **Norsk registreringsgrense:** plattformen må registreres når avgiftspliktig og fritatt omsetning til sammen har oversteget **50 000 kr på 12 måneder** (mval. § 2-1). Før registrering kan plattformen ikke oppgi mva på fakturaen (§ 15-11). **[lest]** https://lovdata.no/dokument/NL/lov/2009-06-19-58
  - Forhåndsregistrering (§ 2-4) gir fradrag for mva på oppstartskostnader. **[lest, paragrafnavn]** Vilkårene er ikke kontrollert.
  - Fritatt eksport (§ 6-22) teller trolig med i 50 000-grensen, fordi grensen gjelder «omsetning … som er omfattet av loven». **[slutning]**
- **Er formidling/provisjon en elektronisk tjeneste?** EUs definisjon: tjenester levert over internett som er «essentially automated and involving minimal human intervention» (forordning 282/2011 art. 7(1)). Eksempel: «the transfer for consideration of the right to put goods or services up for sale on an Internet site operating as an online market» (art. 7(2)(d)). «Conventional auctioneers’ services reliant on direct human intervention» er unntatt. **[lest]** https://eur-lex.europa.eu/eli/reg_impl/2011/282/oj/eng . Den norske definisjonen i mval. § 1-3 første ledd bokstav j er tilsvarende. **[lest]**
  - Klassifiseringen endrer trolig ikke resultatet for B2C i Norden. Både elektroniske tjenester (art. 58) og formidling til forbruker (art. 46, stedet for den underliggende leveransen) beskattes i landet der bonden og kunden er. **[slutning; artikkeltekst ikke åpnet]**
  - Abonnementet (Pro/Premium) er programvare og elektronisk tjeneste. **[slutning]**
- **Non-Union OSS:** én registrering i ett EU-land for alle B2C-tjenester i EU, med kvartalsvis melding innen utgangen av måneden etter kvartalet. Gjelder «supplies of services to non-taxable persons taking place in the EU». **[lest]** https://vat-one-stop-shop.ec.europa.eu/one-stop-shop/declare-and-pay-oss_en
  - EUs grense på 10 000 euro gjelder etter mitt kjennskap bare selgere etablert i EU. En norsk selger skylder trolig mva fra første krone. **[slutning; art. 59c ikke åpnet]**
- **Småbonde uten mva-nummer i EU:** mottakerlandene sier selv at små bedrifter som kjøper tjenester fra utlandet, likevel må registrere seg og betale mva etter omvendt avgiftsplikt:
  - **Sverige** (grense 120 000 SEK): «Du måste också registrera ditt företag för moms om du har köpt tjänster från en beskattningsbar person … i ett annat land.» **[lest]** https://www.skatteverket.se/foretag/moms/momsregistrering/registreradittforetagformoms.4.deeebd105a602bfe38000256.html og https://www.skatteverket.se/momsbefrielse
  - **Danmark** (grense 50 000 kr): ingen bagatellgrense ved kjøp av tjenester fra utlandet. **[søk]** Selve 50 000-grensen er **[lest]** https://info.skat.dk/data.aspx?oid=2049565
  - **Finland** (grense 20 000 euro): småbedrifter betaler mva etter omvendt avgiftsplikt. **[søk]** Selve grensen er **[lest]** https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/vat-for-small-business/
  - Det er altså uklart om vi skal kreve inn mva via OSS (art. 18(2)) eller om bonden skal betale selv. Begge deler gir 25 % kostnad for bonden uten fradrag. **[slutning]**
- **Norsk VOEC** gjelder utenlandske selgere til Norge og er ikke relevant for et norsk AS. **[slutning]**

### Hva betyr det for oss

- I Norge: ta 25 % mva på alle gebyrer når vi har passert 50 000 kr. For bonden under grensen blir prisen reelt 25 % høyere. Det bør synes i prisingen («2–4 % + mva»).
- I Sverige, Danmark og Finland blir mva på gebyrene administrativt tungt for småbønder uten mva-nummer. Alternativene er (1) non-Union OSS for alle uten mva-nummer, eller (2) et datterselskap i hvert land som fakturerer innenlands. Avklares før lansering i landet.

---

## 4. Mva på bondens salg, og hvem som er selger

### Satser

| Land | Planter, frø, stilker | Kilde |
|---|---|---|
| Norge | 25 % (alminnelig sats; planter er ikke næringsmidler). Matsatsen 15 % gjelder «næringsmidler» (§ 5-2). | mval. § 5-1 og § 5-2 **[lest, paragrafer]** https://lovdata.no/dokument/NL/lov/2009-06-19-58 . At levende planter og frø ikke er næringsmidler: **[slutning]** |
| Sverige | 25 %. «25 procent moms på nästan alla varor»; planter er ikke nevnt blant 12 % eller 6 %. Livsmedel har 6 % fra 1.4.2026 til 31.12.2027. | **[lest]** https://www.skatteverket.se/foretag/moms/saljavarorochtjanster/momssatserochundantagfranmoms.4.58d555751259e4d66168000409.html . Planter = 25 %: **[slutning]** |
| Danmark | 25 % (Danmark har ingen redusert sats). | **[søk]** |
| Finland | 25,5 % alminnelig sats. Redusert 13,5 % (fra 1.1.2026) gjelder blant annet matvarer; planter er ikke nevnt. | **[lest]** https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/rates-of-vat/ . Planter = 25,5 %: **[slutning]** |

Grenser for bondens egen registrering: Norge 50 000 NOK, Sverige 120 000 SEK, Danmark 50 000 DKK, Finland 20 000 EUR (kilder i punkt 3).

### Hvem er selger: kommisjon eller formidling

- **Kommisjon:** mval. § 3-1 tredje ledd: «Omsetning av varer i kommisjon anses både som kommisjonærens og kommittentens omsetning.» **[lest]** https://lovdata.no/dokument/NL/lov/2009-06-19-58
  - Skatteetaten definerer kommisjon som salg «i kommisjonærens eget navn, men etter oppdrag fra og for regning av en kommittent».
  - Viktig: når kommittenten (bonden) **ikke** er registrert, skal den registrerte kommisjonæren likevel «beregne merverdiavgift av hele vederlaget». **[lest]** https://www.skatteetaten.no/en/rettskilder/type/handboker/merverdiavgiftshandboken/2023/M-3/M-3-1/M-3-1.4/
- **Formidling i fremmed navn:** «En vareagent som selger varer i fremmed navn og for fremmed regning anses som fullmektig. Vareagenten driver ikke egen vareomsetning, men mottar bare provisjon» og betaler mva av provisjonen. **[lest]** samme kilde

**Konsekvens:** Selger plattformen i eget navn, må plattformen ta 25 % mva av hele plantesalget, også når bonden er under 50 000 kr. Det koster rundt 20 % av omsetningen og ødelegger fordelen for småbønder. **[slutning]**

**Hva som må til for at plattformen IKKE er selger** **[slutning, basert på skillet over]:**

1. Kjøpsavtalen inngås i bondens navn. Bondens navn og org.nr. står som selger i kassen, på kvittering og i ordrebekreftelse.
2. Bonden setter pris, eier varen, bærer risiko for avling og leveranse og har reklamasjonsansvaret.
3. Plattformens vilkår sier at plattformen formidler og ikke kjøper eller selger.
4. Betalingen tas imot av en lisensiert tilbyder på bondens vegne (punkt 1). Gebyret trekkes som vederlag for formidlingen.
5. Frakt: selger plattformen frakt i eget navn, er det plattformens egen omsetning med 25 % mva. Selger bonden frakten, følger den bondens salg. Velg bevisst.

**EUs «deemed supplier»-regel (mva-direktivet art. 14a):** gjelder (1) fjernsalg av importerte varer i sendinger på høyst 150 euro og (2) varesalg i EU fra selgere som ikke er etablert i EU, til forbrukere. Den gjelder ikke innenlands salg fra en bonde etablert i landet. **[søk; artikkeltekst ikke åpnet]**
- ViDA utvider regelen fra 1.7.2028 bare til korttidsutleie av bolig og persontransport på vei (land kan utsette til 1.1.2030). **[lest]** https://taxation-customs.ec.europa.eu/taxation/vat/vat-digital-age-vida_en
- Altså ikke relevant for oss. **[slutning]**

### Hva betyr det for oss

Modellen «bonden er selger, plattformen formidler i bondens navn» er avgjørende både for mva og for forbrukeransvar. Avtaler, kasse, kvitteringer og regnskap må gjenspeile den.

---

## 5. Fakturering av gebyrene

### Krav til salgsdokument (bokføringsforskriften kap. 5)

- **§ 5-1-1:** nummer og dato, partene, ytelsens art og omfang, tid og sted for levering, vederlag og forfall, og mva i NOK. **[lest]** https://lovdata.no/dokument/SF/forskrift/2004-12-01-1558
- **§ 5-2-3:** leveranser som faktureres månedlig, kan faktureres innen 15 virkedager i måneden etter. **[lest]** samme
- **§ 5-2-6:** abonnement kan forskuddsfaktureres for opptil ett år. **[lest]** samme
- **§ 5-2-1:** salgsdokumentet utstedes av selger. Selvfakturering er bare tillatt for listede kjøpergrupper, blant annet samvirke som kjøper fra gårdsbruk, og kjøpere som alene har grunnlaget for å beregne vederlaget, etter skriftlig avtale. **[lest]** samme. Plattformen er ikke kjøper av bondens varer, så dette passer ikke for gebyrene våre. **[slutning]**

**Netto utbetaling med månedlig avregning:** mulig. Plattformen utsteder én månedlig faktura eller avregning til bonden for alle gebyrer (§ 5-2-3), med innholdet i § 5-1-1. Avregningen kan vise brutto salg, trukket gebyr og netto utbetaling. **[slutning]** Etsy gjør det slik: en månedlig faktura den 1. i måneden som oppsummerer gebyrer trukket forrige måned, også for Norge. **[lest]** https://help.etsy.com/hc/en-us/articles/360040584433-How-VAT-Is-Collected-on-Seller-Fees

### E-faktura (EHF/Peppol): nye norske krav

Kilde: Skattedirektoratets uttalelse 30.9.2026 **[lest]** https://www.skatteetaten.no/rettskilder/type/uttalelser/uttalelser/forskrifter-til-lovendringer-om-digital-bokforing-og-e-fakturering/ og forskrift 29.9.2026 nr. 1933 **[lest]** https://lovdata.no/dokument/LTI/forskrift/2026-09-29-1933

| Fra | Krav |
|---|---|
| **1.1.2027** | Bokføringspliktige skal **utstede e-faktura** ved salg til andre bokføringspliktige. Før 2030 gjelder det i praksis bare når mottakeren kan motta (registrert i ELMA/Peppol). Godkjente formater: EHF Fakturering, Peppol BIS Billing, EHF Selvfakturering, Peppol BIS Self-Billing (v3.0+). Andre strukturerte formater kan avtales til 31.12.2029. PDF holder ikke når mottakeren kan motta e-faktura. |
| 1.1.2027 | Unntak (§ 1-2) for bokføringspliktige med omsetning **≤ 50 000 kr** per kalenderår som ikke er regnskapspliktige eller mva-registrerte. De må bare sende e-faktura hvis faktureringssystemet deres kan det. |
| **1.1.2028** | Kjøperens org.nr. skal alltid stå på fakturaen til bokføringspliktig kjøper. Salgsdokument **skal alltid oversendes** til bokføringspliktig kjøper; det kan ikke lenger avtales bort. |
| 1.1.2030 | Plikt til å **motta** e-faktura. Krav om elektronisk regnskapssystem. |

**For oss:**
- Gebyrfakturaer til bønder (enkeltpersonforetak og AS er bokføringspliktige) må sendes som EHF når bonden kan motta. Fra 2028 må fakturaen alltid sendes, ikke bare ligge i portalen. **[slutning]**
- Stilker til blomsterbutikker (B2B, faktura fra bonden): fra 2027 må bonden sende EHF til butikker som kan motta, med mindre bonden er under 50 000 kr og uten mva-registrering. Kan plattformen lage EHF for bonden, blir det en reell salgsfordel. **[slutning]**

**EU (ViDA):** obligatorisk e-fakturering og digital rapportering for B2B over landegrensene fra 1.7.2030. Medlemsland kan innføre innenlands e-faktura fra 14.4.2025. **[lest]** https://taxation-customs.ec.europa.eu/taxation/vat/vat-digital-age-vida_en . Nasjonale innenlandskrav i SE/DK/FI er ikke kontrollert.

### Verktøy og priser (eks. mva, NOK, sjekket 21.12.2026)

| Verktøy | Pris | Merknad | Kilde |
|---|---|---|---|
| Fiken | 219 kr/mnd; API +99 kr/mnd; skattemelding AS 1 590 kr/år | «Send så mange fakturaer du vil», EHF inkludert **[lest]** | https://fiken.no/priser |
| Tripletex | Fra 199 kr/mnd (regnskap og faktura med eFaktura og EHF); fra 299 kr/mnd med lønn. Tillegg ved over 500 bilag/år. **[lest]** | Planene er ikke kontrollert i detalj | https://www.tripletex.no/priser/ |
| PowerOffice Go | Regnskap Nano 110 kr/mnd, Mikro 220 kr/mnd, Regnskap 455 kr/mnd; bilag 4–9 kr; eFaktura til private +3 kr/faktura **[lest]** | Innholdet i planene er ikke kontrollert | https://poweroffice.com/no/priser/ |
| Stripe Invoicing | 0,4 % eller 0,5 % per betalt faktura (to planer) **[lest]** | EHF/Peppol-støtte er ikke funnet; sjekk før valg | https://stripe.com/invoicing/pricing |

### Hvordan andre gjør det

- **Etsy:** månedlig mva-faktura for gebyrer, også for norske butikker. Uten mva-ID tas mva; med mva-ID gis faktura uten mva. **[lest]** https://help.etsy.com/hc/en-us/articles/360040584433-How-VAT-Is-Collected-on-Seller-Fees
- **Wolt:** utbetalingsrapport med «Wolt invoice» (provisjon og gebyrer til restauranten), «Merchant invoice», «Payout report» (netto) og «Sales report». **[lest, overskrifter]** https://merchant.wolt.com/en/nor/learning-center/guide-to-merchant-payout-reports . Wolt-vilkår (Island) gir Wolt fullmakt til selvfakturering på vegne av restauranten for refusjoner. **[søk]** https://merchant.wolt.com/en/isl/marketplace-product-addendum
- **Finn, Epla, Dagens:** ikke funnet. Søkte på «Dagens produsent provisjon faktura» uten treff på vilkårene. Finn og Epla ble ikke undersøkt på grunn av tid.

### Hva betyr det for oss

Lag én månedlig gebyrfaktura per bonde, i EHF, fra regnskapssystemet via API (Fiken, Tripletex eller PowerOffice), sammen med en avregning som viser brutto, gebyr og netto. Ikke bruk Stripe Invoicing som eneste faktureringskanal mot norske bedrifter før EHF er avklart.

---

## 6. Forbrukerregler ved forhåndsbetaling

### Norge

| Tema | Regel | Kilde |
|---|---|---|
| Forhåndsbetaling | § 38 annet ledd: uten annen avtale må forbrukeren ikke betale før tingen er overlevert. Forhåndsbetaling kan altså avtales. **Men** tredje ledd: forbrukeren «er ikke bundet av en forhåndsavtale om plikt til å betale på et bestemt tidspunkt uavhengig av om selgeren oppfyller til rett tid». Retten til å holde tilbake betaling ved forsinkelse kan ikke avtales bort. **[lest]** | forbrukerkjøpsloven § 38, https://lovdata.no/dokument/NL/lov/2002-06-21-34 |
| Avbestilling | § 41: forbrukeren kan avbestille før levering. Selgeren kan ikke holde fast ved kjøpet, men kan kreve erstatning for tap. Et avtalt avbestillingsgebyr kan ikke være høyere enn erstatningen normalt ville vært. **[lest]** | samme, § 41 |
| Forbrukertilsynet | Trekkes beløpet før varen sendes, er det forskuddsbetaling. Kjøperen skal «opplyses klart om dette i bestillingsprosessen». **[søk]** (siden ble ikke åpnet) | https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/veiledning-standard-salgsbetingelser-forbrukerkjop-varer-internett |
| Angrerett, planter | Unntak for «varer som forringes eller raskt går ut på dato» (§ 22 b). Departementets veileder nevner «avskårne blomster» som eksempel. Levende planter er ikke nevnt. Forbrukertvistutvalget ga i en sak forbrukeren angrerett på planter fra planteskole, men der var spørsmålet om det var «organisert ordning», ikke om plantene var unntatt. **[lest]** | angrerettloven § 22, https://lovdata.no/dokument/NL/lov/2014-06-20-27 ; veileder https://www.regjeringen.no/contentassets/6d6b5195d1ee4133977bf5339d1623d9/veileder-angrerett-2017.pdf |
| Angrerett, kurs | Unntak for «tjenester knyttet til fritidsaktiviteter når det i avtalen er fastsatt en bestemt dato» (§ 22 m). **[lest]** | samme |
| Markedsplassens plikter | § 9 a: før avtalen skal markedsplassen opplyse om rangering, **om selgeren er næringsdrivende eller ikke** (basert på selgerens erklæring), og **fordelingen av plikter** mellom selger og markedsplass. **[lest]** | samme lov, § 9 a |
| Ehandelsloven § 8 | Plattformen (og bonden) skal oppgi navn, adresse, e-post, foretaksregister og org.nr., og om virksomheten er mva-pliktig. **[søk]** | https://lovdata.no/dokument/NL/lov/2003-05-23-35 |
| DSA i Norge | Nkom skriver at DSA er «forventet innført i norsk rett». Ikrafttredelse i Norge er ikke funnet per 21.12.2026. **[lest]** | https://nkom.no/trygt-internett/dsa |

### Sverige, Danmark, Finland

| | Forhåndsbetaling / avbestilling | Angrerett levende planter | Kilde |
|---|---|---|---|
| SE | Konsumentköplagen 7 kap. 2 §: uten avtale betaler forbrukeren tidligst når varen holdes tilgjengelig, så forhåndsbetaling kan avtales. 7 kap. 3 §: avbestilling før levering er alltid mulig, mot erstatning etter 7 §. Forhåndsavtalt erstatning må være rimelig. **[lest]** | Distansavtalslagen 2 kap. 11 § p. 4: unntak for «vara som snabbt kan försämras eller bli för gammal» **[lest]**. Om planter omfattes, er ikke funnet. | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/konsumentkoplag-2022260_sfs-2022-260/ og https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-200559-om-distansavtal-och-avtal-utanfor_sfs-2005-59/ |
| DK | Ikke funnet. Retsinformation lastet ikke riktig dokument. | Forbrugeraftaleloven gjennomfører EU-direktiv 2011/83 art. 16(d), «goods which are liable to deteriorate or expire rapidly» **[lest direktivet]**. Dansk paragrafnummer er ikke kontrollert. | https://eur-lex.europa.eu/eli/dir/2011/83/oj/eng |
| FI | Ikke funnet. Finlex-siden lastet ikke tekst. | Samme direktivregel, kuluttajansuojalaki kap. 6 **[søk]** | samme |

**Angreknapp:** Sverige har innført «frånträdandefunktion» (10 a §, Lag 2026:246) **[lest]**. Angrerettloven er endret ved lov 19.6.2026 nr. 34, i kraft når Kongen bestemmer **[lest]**. Innholdet i den norske endringen er ikke kontrollert. Trolig gjelder begge «angreknapp»-direktivet (EU) 2023/2673 **[slutning]**.

### EU-plattformregler (DSA)

- **Art. 30 «Traceability of traders»:** plattformen skal ha selgerens navn, adresse, telefon, e-post, ID-dokument, betalingskonto, foretaksregister og nummer, og en egenerklæring om at varene følger EU-regler. Navn, foretaksregister og egenerklæring skal vises for kundene. **[lest]** https://eur-lex.europa.eu/eli/reg/2022/2065/oj/eng
- **Art. 29:** denne delen (art. 30–32) gjelder **ikke** for mikro- og småbedrifter som ikke er svært store plattformer. **[lest]** samme
- **Art. 13:** en tilbyder uten etablering i EU som tilbyr tjenester i EU, skal utpeke en **juridisk representant** i ett EU-land. Det finnes ikke noe småbedriftsunntak i artikkelen. **[lest]** samme

### Hva betyr det for oss

- Full forhåndsbetaling måneder før levering er lov, men:
  - Kunden kan avbestille før levering i både Norge og Sverige. Bonden kan bare kreve erstatning for reelt tap. Vi trenger en tydelig avbestillingsregel, for eksempel et rimelig gebyr eller full refusjon før en frist.
  - Kunden kan holde tilbake betaling ved forsinkelse. Forhåndsbetaling må derfor kunne refunderes raskt ved forsinkelse eller avlingssvikt.
  - Forhåndsbetaling må vises tydelig i kassen.
- Ikke lov kunden at det aldri er angrerett på pluggplanter. Unntaket er sikkert for avskårne blomster (stilker), men usikkert for levende planter. Kurs med fast dato er unntatt.
- Vis i kassen: «Selger: [bonde], org.nr., mva-registrert ja/nei, næringsdrivende», og hvem som har ansvar for hva (§ 9 a).
- I EU: utpek en DSA-representant ved lansering i SE/DK/FI, med mindre vi har et datterselskap der. Art. 30 kan vi slippe så lenge vi er en småbedrift, men samme data trengs uansett for DAC7 og KYC.

---

## 7. Fysisk salg (marked)

| Tema | Regel | Kilde |
|---|---|---|
| Hva er kontantsalg | Salg der betaling skjer ved levering med **kort eller kontanter**. «Salg over internett … anses ikke som kontantsalg.» Kortbetaling på marked er altså kontantsalg. **[lest]** | bokføringsforskriften § 5-3-1 bokstav a, https://lovdata.no/dokument/SF/forskrift/2004-12-01-1558 |
| Hovedregel | Kontantsalg skal registreres i et kassasystem med produkterklæring (§ 5-3-2). **[lest]** | samme |
| Unntak | Ambulerende eller sporadisk kontantsalg som ikke overstiger **3 G** i året for denne virksomheten, eller kontantsalg **≤ 50 000 kr** eks. mva i året (§ 5-4-1). Salget kan da føres i innbundet bok, på forhåndsnummererte bilag eller oppstilling. Kunden skal få kvittering hvis kunden ber om det. **[lest]** | samme |
| 3 G i kroner | G = 136 549 kr fra 1.5.2026, så 3 G = **409 647 kr**. **[lest G; regnet ut]** | https://www.nav.no/grunnbelopet |
| Leverandør av kassasystem | Kassasystemlova: leverandøren skal levere produkterklæring til skattekontoret før systemet tilbys (§ 5), med systembeskrivelse (§ 3). **[lest]** | https://lovdata.no/dokument/NL/lov/2015-06-19-58 |
| Penger på marked | I Ski-VM-saken tok arrangøren betalt på terminaler og betalte selgerne senere. Det var ulovlig betalingstjeneste (punkt 1). **[lest]** | Ski-VM-brevet |

### Hva betyr det for oss

- En bonde som selger på marked under 409 647 kr i året (eller under 50 000 kr), trenger ikke kassasystem. Det gjelder de fleste av våre bønder. **[slutning]**
- Tilbyr vi en markedsapp for kortbetaling, må pengene gå rett fra en lisensiert tilbyder til bonden. Hvis appen skal brukes av bønder over grensen, blir vi «leverandør av kassasystem» og må levere produkterklæring. Det bør vente.

---

## Det viktigste

1. Plattformen må aldri ta imot eller holde kundens penger selv. Finanstilsynet regnet nettopp dette som ulovlig betalingstjeneste i Ski-VM-saken (2025) og varsler politianmeldelse neste gang.
2. Handelsagentunntaket er smalt i dag (EBA, Danmark) og blir snevrere med PSR, vedtatt av Europaparlamentet 15.12.2026. Ikke bygg på det.
3. Norsk plattformrapportering (fra inntektsåret 2026) omfatter ikke varesalg. Plantesalg i Norge rapporteres ikke. Kurs med fast timeplan er unntatt.
4. I SE/DK/FI omfatter DAC7 varer. Nesten alle aktive bønder passerer 2 000 euro. En norsk plattform må registrere seg i et EU-land eller rapportere via et datterselskap.
5. Gebyrer til norske bønder får 25 % mva når vi passerer 50 000 kr. For bønder uten mva-registrering er det en ren kostnad.
6. Gebyrer til nordiske småbønder uten mva-nummer gir enten mva gjennom non-Union OSS for oss, eller registreringsplikt for bonden. Det må løses før lansering i hvert land.
7. Selger plattformen i eget navn (kommisjon), skylder plattformen mva av **hele** plantesalget, også fra småbønder. Salget må skje i bondens navn.
8. E-faktura er påbudt fra **1.1.2027** når kjøperen kan motta. Fra 2028 må fakturaen alltid sendes. Det gjelder både våre gebyrfakturaer og bøndenes stilkfakturaer til blomsterbutikker.
9. Full forhåndsbetaling er lov, men kunden kan avbestille før levering (Norge § 41, Sverige 7:3) og holde tilbake betaling ved forsinkelse. Det kan ikke avtales bort.
10. Angrerettunntaket er sikkert for avskårne blomster, men usikkert for levende pluggplanter.

## Anbefaling for Blomsterkollektivet

**Rekkefølge:**

1. **Betaling først (blokkerer lansering).** Velg tilbyder der bonden er egen kunde og pengene går direkte fra tilbyderen til bonden, med plattformgebyret trukket av tilbyderen. Ingen penger på vår konto. Bygg kassen slik at bonden står som selger (navn, org.nr., mva-status), og plattformen står som formidler.
2. **Mva og faktura (blokkerer første faktura).** Registrer AS-et i Merverdiavgiftsregisteret når 50 000 kr er i sikte, eller forhåndsregistrer. Lag en månedlig gebyrfaktura per bonde i EHF fra et regnskapssystem med API, sammen med en avregning (brutto, gebyr, netto). Dette må være på plass fra første dropp, fordi e-fakturakravet gjelder fra 1.1.2027.
3. **Forbrukervilkår (blokkerer lansering).** Skriv vilkår for forhåndsbetaling, avbestilling, forsinkelse og avlingssvikt. Ta angrerett for pluggplanter med forsiktighet, og skriv § 9 a-opplysningene i kassen.
4. **Datamodell for selgere nå.** Samle inn TIN/fødselsnummer, fødselsdato, org.nr., mva-nummer, kontonummer og gebyr per kvartal. Det trengs ikke i Norge i dag, men er påkrevd for DAC7 i Norden og billig å gjøre fra start.
5. **Før Norden.** Velg mellom (a) norsk AS med non-Union OSS, EU-registrering for DAC7 og DSA-representant, eller (b) datterselskap per land. Alternativ (b) er trolig enklere når et land har mange bønder. Ta beslutningen med en nordisk mva-rådgiver.
6. **Markedssalg senere.** Tilby bare kortbetaling på marked hvis pengene går direkte til bonden. Ikke bygg et eget kassasystem.

Begrunnelse: punkt 1–3 er lovkrav som gjelder fra første krone. Feil her kan gi straffeansvar (konsesjon), mva-krav på hele omsetningen (kommisjon) eller ugyldige vilkår (forbruker). Punkt 4–6 kan vente, men datamodellen er billig nå og dyr å endre senere.

## Usikkert / må spørres om

**Til regnskapsfører/jurist, sortert etter hva som blokkerer lansering:**

*Blokkerer lansering i Norge:*

1. Er vår konkrete flyt (tilbyder, connected accounts, gebyr trukket av tilbyderen, utbetaling til bondens konto) fri for konsesjonsplikt etter finansforetaksloven? Bør vi be Finanstilsynet om en uttalelse?
2. Hva må stå i avtale, kasse og kvittering for at vi er fullmektig i bondens navn (mval. § 3-1) og ikke kommisjonær? Gjelder det også frakten på 79 kr? Hvem selger frakten?
3. Kan vi gjøre bonden ansvarlig som selger overfor forbrukeren? Hvilket ansvar har vi likevel etter angrerettloven § 9 a og markedsføringsloven?
4. Avbestilling: hvilket avbestillingsgebyr er lovlig for pluggplanter dyrket for et bestemt dropp (forbrukerkjøpsloven § 41)? Hvordan formulerer vi forsinkelse og avlingssvikt?
5. Har kjøpere av levende pluggplanter angrerett (angrerettloven § 22 b)? Hva med frø og knoller?
6. Kan vi utstede kvittering eller salgsdokument i bondens navn på bondens vegne, når bonden er selger? Hvordan skal bonden bokføre brutto salg og gebyr ved netto utbetaling?
7. Når må vi mva-registrere oss, og bør vi forhåndsregistrere (§ 2-4)? Hvordan skal 2–4 % + 200 kr + abonnement oppgis til bønder uten mva-registrering?

*Blokkerer første faktura:*

8. Er en månedlig avregning med innholdet i § 5-1-1 nok som salgsdokument for alle gebyrer? Må droppavgiften faktureres ved dropp eller samlet månedlig?
9. EHF fra 1.1.2027: gjelder plikten bønder som er enkeltpersonforetak med lav omsetning, og hvordan sjekker vi ELMA automatisk? Kan plattformen lage stilkfakturaer i EHF på bondens vegne?

*Blokkerer Norden:*

10. Skal vi ta inn mva for svenske, danske og finske småbønder uten mva-nummer via non-Union OSS (282/2011 art. 18(2)), eller skal de selv betale etter omvendt avgiftsplikt? Hva er minst byrde for bonden, og hva er lovlig?
11. DAC7: må en norsk plattform registrere seg i et EU-land når Norge ikke rapporterer varer? Hvilket land er enklest? Når må due diligence være ferdig?
12. Datterselskap per land eller norsk AS med EU-registreringer: hva er billigst samlet (mva, DAC7, DSA art. 13, regnskap)?
13. Hva gjelder i dansk og finsk forbrukerrett for forhåndsbetaling, avbestilling og angrerett på levende planter? Dette ble ikke kontrollert her.

*Kan vente:*

14. Når kommer PSR/PSD3 og DSA inn i norsk rett, og endrer det noe for valget av tilbyder?
15. Markedsapp med kort: blir vi «leverandør av kassasystem» etter kassasystemlova?

**Til betalingsleverandøren:**

- Står bonden som egen kunde og betalingsmottaker, og går utbetalingen direkte fra dere til bondens konto?
- Hvor lenge kan midler fra forhåndssalg stå (måneder), og er de sikret som klientmidler?
- Kan dere levere grunnlag for DAC7 (TIN, kvartalsvis vederlag og gebyr)?
- Kan dere trekke plattformgebyret og samtidig gi en faktura- eller avregningsfil?

## Kildeliste

**Betaling**
- Finanstilsynet, Betalingsforetak: https://www.finanstilsynet.no/tillatelser/betalingsforetak
- Finanstilsynet, Ski-VM-brevet 28.8.2025: https://www.finanstilsynet.no/contentassets/177a99188e8f4b4993f7a849e09ce743/angaende-betalingstjenester-under-ski-vm-i-trondheim-2025.pdf
- Finansforetaksforskriften § 1-7: https://lovdata.no/forskrift/2016-12-09-1502/§1-7
- EBA Q&A 2020_5355: https://www.eba.europa.eu/single-rule-book-qa/qna/view/publicId/2020_5355
- Finanstilsynet DK, handelsagenter (2022): https://cdn.finanstilsynet.dk/finanstilsynet/Media/638423809956095564/Vejledende_udtalelse_handelsagenter.pdf
- Europaparlamentet om PSD3/PSR 15.12.2026: https://www.europarl.europa.eu/news/en/press-room/20261210IPR49330/new-eu-payment-rules-for-better-protection-against-fraud-and-hidden-fees
- Rådet, PSR-tekst 8543/1/26 REV 1: https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1/en/pdf

**Rapportering**
- Skatteetaten DPI, om ordningen: https://www.skatteetaten.no/bedrift-og-organisasjon/rapportering-og-bransjer/tredjepartsopplysninger/andre-bransjer/digital-plattforminformasjon-dpi/om-ordningen
- Skatteetaten DPI, rettledning: https://www.skatteetaten.no/bedrift-og-organisasjon/rapportering-og-bransjer/tredjepartsopplysninger/andre-bransjer/digital-plattforminformasjon-dpi/veiledning-for-digital-plattforminformasjon-dpi
- Lov 20.6.2025 nr. 64: https://lovdata.no/dokument/LTI/lov/2025-06-20-64
- EU-kommisjonen om DAC7: https://taxation-customs.ec.europa.eu/taxation/tax-transparency-cooperation/administrative-co-operation-and-mutual-assistance/dac7_en
- EU-kommisjonen om DAC recast 11.12.2026: https://taxation-customs.ec.europa.eu/news/commission-welcomes-council-agreement-recast-directive-administrative-cooperation-dac-2026-12-11_en
- Revenue (IE), registrering: https://www.revenue.ie/en/companies-and-charities/international-tax/aeoi/dac7/registration.aspx
- Revenue (IE), likeverdighet: https://www.revenue.ie/en/companies-and-charities/international-tax/aeoi/dac7/non-union-platform-operators.aspx
- Skat.dk, grense for varesalg: https://info.skat.dk/data.aspx?oid=2365753
- Vero.fi, DAC7 for selgere: https://www.vero.fi/en/individuals/tax-cards-and-tax-returns/income/earned-income/selling-goods-and-services-on-a-digital-platform/
- Skatteverket, KU90–93: https://www.skatteverket.se/foretag/skatterochavdrag/kontrolluppgifter/kontrolluppgifterfranplattformsoperatorerku90ku91ku92ochku93.4.21e4ba96188260715e3109.html

**Mva**
- Merverdiavgiftsloven: https://lovdata.no/dokument/NL/lov/2009-06-19-58
- Mva-håndboken 3-1.4, kommisjon: https://www.skatteetaten.no/en/rettskilder/type/handboker/merverdiavgiftshandboken/2023/M-3/M-3-1/M-3-1.4/
- Gjennomføringsforordning 282/2011: https://eur-lex.europa.eu/eli/reg_impl/2011/282/oj/eng
- OSS, melding og betaling: https://vat-one-stop-shop.ec.europa.eu/one-stop-shop/declare-and-pay-oss_en
- ViDA: https://taxation-customs.ec.europa.eu/taxation/vat/vat-digital-age-vida_en
- Skatteverket, momsbefrielse: https://www.skatteverket.se/momsbefrielse
- Skatteverket, momsregistrering: https://www.skatteverket.se/foretag/moms/momsregistrering/registreradittforetagformoms.4.deeebd105a602bfe38000256.html
- Skatteverket, momssatser: https://www.skatteverket.se/foretag/moms/saljavarorochtjanster/momssatserochundantagfranmoms.4.58d555751259e4d66168000409.html
- Skat.dk, registrering: https://info.skat.dk/data.aspx?oid=2049565
- Vero.fi, mva for småbedrifter: https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/vat-for-small-business/
- Vero.fi, mva-satser: https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/vat/rates-of-vat/

**Bokføring og faktura**
- Bokføringsforskriften: https://lovdata.no/dokument/SF/forskrift/2004-12-01-1558
- Forskrift 29.9.2026 nr. 1933: https://lovdata.no/dokument/LTI/forskrift/2026-09-29-1933
- Skattedirektoratet om e-faktura 30.9.2026: https://www.skatteetaten.no/rettskilder/type/uttalelser/uttalelser/forskrifter-til-lovendringer-om-digital-bokforing-og-e-fakturering/
- Kassasystemlova: https://lovdata.no/dokument/NL/lov/2015-06-19-58
- Nav, grunnbeløpet: https://www.nav.no/grunnbelopet

**Forbruker og plattform**
- Forbrukerkjøpsloven: https://lovdata.no/dokument/NL/lov/2002-06-21-34
- Angrerettloven: https://lovdata.no/dokument/NL/lov/2014-06-20-27
- Veileder om angrerett (2017): https://www.regjeringen.no/contentassets/6d6b5195d1ee4133977bf5339d1623d9/veileder-angrerett-2017.pdf
- Forbrukertilsynet, standard salgsbetingelser: https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/veiledning-standard-salgsbetingelser-forbrukerkjop-varer-internett
- Konsumentköplagen (2022:260): https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/konsumentkoplag-2022260_sfs-2022-260/
- Distansavtalslagen (2005:59): https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-200559-om-distansavtal-och-avtal-utanfor_sfs-2005-59/
- Forbrukerrettighetsdirektivet 2011/83: https://eur-lex.europa.eu/eli/dir/2011/83/oj/eng
- DSA, forordning 2022/2065: https://eur-lex.europa.eu/eli/reg/2022/2065/oj/eng
- Nkom om DSA: https://nkom.no/trygt-internett/dsa

**Verktøy og andre markedsplasser**
- Fiken: https://fiken.no/priser
- Tripletex: https://www.tripletex.no/priser/
- PowerOffice: https://poweroffice.com/no/priser/
- Stripe Invoicing: https://stripe.com/invoicing/pricing
- Etsy: https://help.etsy.com/hc/en-us/articles/360040584433-How-VAT-Is-Collected-on-Seller-Fees
- Wolt: https://merchant.wolt.com/en/nor/learning-center/guide-to-merchant-payout-reports
