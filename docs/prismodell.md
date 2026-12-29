# Prismodell for bøndene

Status 2026-12-20: forslag, ikke bestemt. Tallene er utgangspunkt til å prøve, ikke regnet på kostnader. Bygger på [blomsterbonder.md](blomsterbonder.md), «Hva plattformen tar betalt», og [stilker.md](stilker.md), der prisen for butikksalg er drøftet.

Bygget 2026-12-21: nivåene Gratis, Pro og Premium (modellen `abonnement` på bonden, og listen over hva hvert nivå gir i `apps/backend/src/lib/niva.ts`). Egne farger, Pro-delen (Sesongen) og widget uten linjen krever Pro. API og MCP krever Premium. «Prøv Pro gratis ut sesongen» gir Pro til 31. oktober, én gang per bonde, uten betaling. Fra 2026-12-29 kan Marte også frita en bonde for andelen vår med krysset «Ingen andel» samme sted (0 % og 0 kr uansett nivå, til krysset tas bort). Marte setter nivået i Medusa-admin under Bønder, og bonden ser sitt på `/admin/abonnement`. Ikke bygget: betaling for abonnementet, egne e-poster til følgerne, statistikk over besøk, at andelen regnes ut og lagres på ordren, stilker og eget domene.

## Det Marte har sagt

2026-12-20:

- Jo flere som aktivt bruker plattformen, jo bedre. Men noe må være Pro, som man betaler for.
- Noe kan betales per dropp, eller bli billigere per dropp med abonnement.
- Blomsterbønder er sesongbaserte, så et abonnement bør kanskje gjelde et år.
- Skal noe være forbeholdt dem med abonnement? For eksempel å kunne endre profilen?
- Salg til blomsterbutikker: tar vi en andel, går de bare direkte.
- En API og MCP, så bonden kan koble til sin egen KI og legge til og endre ting ved å snakke med den. Kanskje Pro. Er det komplisert?
- Blomsterdata kan hentes automatisk fra de store aktørene, så bonden får all informasjon direkte.
- Skal en Pro-bruker få `blomsteribyen.blomsterkollektivet.no`?

## Tre regler

1. **Det som gjør bonden synlig og aktiv, er gratis.** Siden hennes, redigeringen av innholdet, fargeforslagene, skrift og oppsett, følgere, omtaler og de faste e-postene. En bonde med en tom eller gammel side gjør plattformen dårligere for kundene og for de andre bøndene. Å holde siden oppdatert skal derfor aldri koste noe. Det som pynter mer, kan være Pro (Marte 2026-12-20: «noen ting må være lukket til Pro», for eksempel egne farger og noen deler av siden).
2. **Vi tar betalt der salget går gjennom butikken.** Et dropp betales i kassen vår, så ingen kan gå utenom. Det er her inntektene er.
3. **Pro er verktøy for bondens egen forretning, og det som gjør siden mer hennes.** Det som sparer henne tid, gir henne salg og kontakt også utenfor plattformen, eller lar henne pynte siden mer enn forslagene gjør.

## Forslaget

Tre nivåer (Marte 2026-12-20): Gratis, Pro og Premium.

| | Gratis | Pro | Premium |
|---|---|---|---|
| **Pris** | 0 kr | 1 490 kr i året | 3 490 kr i året (Marte: greit) |
| Bondens side, redigering, de åtte fargeforslagene, skrift og de tre oppsettene for toppen | Ja | Ja | Ja |
| Egne farger (fargevelgeren) | Nei | Ja | Ja |
| Deler av siden merket Pro. Hvilke er ikke bestemt, Sesongen er eksempelet i skissen | Nei | Ja | Ja |
| Omtaler og tilbakemeldinger fra kundene ([vurderinger.md](vurderinger.md)) | Ja | Ja | Ja |
| Forespørsler fra kunder | Ja | Ja | Ja |
| Widgets på egen nettside ([innebygd.md](innebygd.md)). Forslag | Med linjen «Gjennom Blomsterkollektivet» | Uten linjen, med egne farger | Som Pro |
| Følgere, og e-postene som sendes av seg selv (dropp åpnet, siste dager, nytt kurs) | Ja | Ja | Ja |
| Hendelser, åpningstider, «Ta kontakt» | Ja | Ja | Ja |
| **Dropp** | 200 kr når det godkjennes, og 4 % av plantesalget | 3 % | 2 % |
| **Kurs og hendelser med påmelding** | 0 kr | 0 kr | 0 kr |
| **Kurs og hendelser med betaling** (kommer, se under) | 4 % per plass | 3 % per plass | 2 % per plass |
| Hvor mange som følger | Antallet | Også besøk, hvor de kom fra, og hvor mange som bestilte etter en e-post | Som Pro |
| Egne e-poster til følgerne | Nei | Ja, gjennom oss, med samme avmelding og en grense for hvor ofte. Se [folg-og-varsler.md](folg-og-varsler.md) | Ja |
| Stilker til butikker: ukeliste, forespørsler, butikkpriser ([stilker.md](stilker.md)) | 149 kr for hver måned hun legger ut en ukeliste | Med i Pro | Med |
| Snakke med sin egen KI (MCP), og API ([api-og-mcp.md](api-og-mcp.md)) | Nei | Nei | Ja |
| Eget domene (`blomsteribyen.no` til siden hennes). Idé, lagt til side | Nei | Kanskje senere | Kanskje senere |

**Kurs og hendelser:** påmelding uten betaling er gratis på alle nivåer, fordi den fyller kalenderen og gir følgere. Med betaling gjennom oss (når den kommer) er andelen den samme som for dropp, men uten den faste avgiften på 200 kr. Et kurs til 650 kr med åtte plasser gir oss 208 kr med Gratis, 156 kr med Pro og 104 kr med Premium.

**Andelen synker med nivået:** en Premium-bonde gir oss 2 % av salget, mot 4 % og 200 kr per dropp med Gratis. Til gjengjeld betaler hun 3 490 kr i året. For en bonde med to dropp på til sammen 40 000 kr får vi 2 000 kr med Gratis, 2 690 kr med Pro og 4 290 kr med Premium. Med to dropp i året tjener vi mer på Premium enn på Gratis så lenge hun selger for under rundt 155 000 kr.

**Premium** er for de som vil koble sine egne systemer eller sin egen KI til kontoen. Det er den dyreste delen å bygge og drive (se [api-og-mcp.md](api-og-mcp.md)), og den laveste andelen per salg gjør det lønnsomt for de største.

**Slik ser Pro ut i admin** (Marte 2026-12-20): det som er Pro, har et merke «Pro». Uten Pro er det låst, og et trykk åpner en boks om å oppgradere, med «Prøv Pro gratis ut sesongen». En del merket Pro står ikke på siden uten Pro. Se [design.md](design.md), «Siden din i admin». Hva som er Pro, bestemmes senere.

**Pro: 1 490 kr per år**, betalt før sesongen. Det er rundt 124 kr i måneden. Første sesong er gratis for bøndene som er med fra starten.

Når Pro lønner seg for bonden, bare regnet på dropp:

| Salg i dropp per år | Gratis | Pro, med 1 490 kr | Forskjell |
|---|---|---|---|
| Ett dropp, 20 000 kr | 1 000 kr | 2 090 kr | Gratis er 1 090 kr billigere |
| To dropp, 40 000 kr | 2 000 kr | 2 690 kr | Gratis er 690 kr billigere |
| Fire dropp, 120 000 kr | 5 600 kr | 5 090 kr | Pro er 510 kr billigere |

Premium, med 3 490 kr: 3 890 kr for ett dropp på 20 000 kr, 4 290 kr for to på 40 000 kr, og 5 890 kr for fire på 120 000 kr. Premium lønner seg på andelen alene over Pro først ved et salg på 200 000 kr i året. Det er API og MCP som er grunnen.

Pro betaler seg på droppene alene først for de største. For de fleste er det verktøyene som er grunnen. Har hun stilker til butikker i fem måneder, er det 745 kr av de 1 490.

## Hva det koster i dag å ha en nettside

Marte 2026-12-20: en egen nettside er ikke gratis heller. Hva koster den? Listepriser sjekket 2026-12-20. Dollar er regnet om med omtrent 11 kr (*verifiser* kursen). Prisene er uten mva der ikke annet står.

| Hva | Pris | Kilde |
|---|---|---|
| Instagram og Facebook | 0 kr, men ingen kasse, ingen liste over kundene, og det er algoritmen som bestemmer hvem som ser innleggene | |
| Domene (.no) | 99 kr første år, så 125–300 kr i året (Domeneshop 209 kr, med mva) | [domeneinfo.no](https://www.domeneinfo.no/hvor-kjope-domene/) |
| Wix, minste plan med eget domene (Light) | 17 dollar i måneden, rundt 2 250 kr i året | [digitelle.no](https://digitelle.no/wordpress-vs-wix-i-2026-hvilken-plattform-bor-du-velge-for-bedriftens-nettside/) |
| Squarespace, minste plan (Basic) | 19 dollar i måneden med årlig betaling, rundt 2 500 kr i året | [Squarespace](https://www.squarespace.com/assets/pricing.txt) |
| Shopify, nettbutikk (Basic) | 289 kr i måneden med årlig betaling, 3 468 kr i året. Pluss 2 % av salget når betalingen går gjennom Vipps og ikke Shopify sin egen | [Shopify](http://www.shopify.com/no/pricing), [box.no](https://box.no/innsikt/shopify-norway) |
| Vipps på nett | Rundt 2,5–3 % og 1 kr per betaling, avhengig av løsning. Dette betaler bonden hos oss også, fordi pengene går til hennes egen Vipps | [Vipps](https://vippsmobilepay.com/no/betalt-paa-nett), [box.no](https://box.no/innsikt/betalingslosning) |
| Nyhetsbrev (Mailchimp) | Gratis opp til 250 adresser. 13 dollar i måneden for 500, rundt 1 700 kr i året | [Mailchimp](https://mailchimp.com/landers/pricing/essentials) |
| Nettside laget av et byrå | 40 000–120 000 kr, eller fra 2 500 kr i måneden | [box.no](https://box.no/innsikt/wix-nettside) |

**Det vanlige for en liten gård:** Instagram, og kanskje en side i Wix eller Squarespace med domene, rundt **2 500 kr i året**. Med nyhetsbrev blir det rundt **4 000 kr**. Med nettbutikk i Shopify blir det rundt **3 500 kr i året, pluss 2 %** av salget, pluss Vipps. I tillegg kommer tiden det tar å bygge og holde siden ved like, og den er den største kostnaden for de fleste.

**Hva det betyr for prisen vår:**

- **Gratis må konkurrere med Instagram,** som er gratis. Derfor må siden, følgerne og de faste e-postene være gratis.
- **Pro til 1 490 kr i året er billigere enn Wix eller Squarespace alene,** og har med det de ikke har: kassen, følgere, e-postene og kalenderen, og at kundene finner henne gjennom kollektivet. Det gir rom for 1 990 kr senere. Forslaget er å starte på 1 490 kr, og første sesong gratis.
- **4 % per dropp kan virke mye ved siden av Shopify sine 2 %.** Forskjellen er at hos oss er kundene der allerede, og hun slipper å betale for nettbutikken. Det bør stå tydelig på siden for bønder.
- **Eget domene er den vanligste grunnen til å betale for Wix.** Det er lagt til side (se under), så Pro er en nettside uten eget domene. Det er greit for de fleste, men verdt å vite når vi sammenligner.

## Salg til blomsterbutikker

Ingen andel av salget. Det er det samme som [stilker.md](stilker.md) kom fram til: betaling og levering skjer utenfor oss, så en prosent gjør at butikk og bonde avtaler direkte neste gang. Bonden betaler en fast pris for verktøyet (ukelisten, forespørslene, butikkprisene), og verktøyet må være så godt at det er lettere å bruke det enn å ringe. Flere butikker og bønder gjør årshjulet og ukelistene mer verdt for alle, og det er det plattformen tjener på.

## MCP: bonden snakker med sin egen KI

Bonden kobler Claude eller ChatGPT til kontoen sin, og kan si: «Legg inn et såkurs 13. mars kl. 11–14, 350 kroner, åtte plasser», eller «Bytt teksten om gården til denne». Det er med i Premium (Marte 2026-12-20). Hele planen står i [api-og-mcp.md](api-og-mcp.md).

**Er det komplisert?** Middels. Delene:

- **Verktøyene er tynne.** Hvert verktøy kaller den samme arbeidsflyten som admin bruker: hent siden, endre en del, legg til en hendelse, endre åpningstidene, last opp et bilde, se droppene, se følgertallet. Ingen forretningslogikk lages to ganger. Derfor bør admin og API-et bygges først, og MCP til slutt.
- **Innloggingen er den største biten.** En MCP-tjener på nett krever OAuth med tilleggene MCP bestemmer ([spesifikasjonen](https://modelcontextprotocol.io/specification/latest/basic/authorization)). Den skal fortelle hvor man logger inn ([RFC 9728](https://www.rfc-editor.org/rfc/rfc9728.html)), og Claude registrerer seg som klient av seg selv ([Claude](https://claude.com/docs/connectors/building/authentication)). Bonden trykker «Koble til», logger inn som hun gjør i butikken, og godtar. Medusa har innlogging, men ikke en slik OAuth-tjener. Den må legges til.
- **Hun skal ikke kunne angre på det KI-en gjorde.** Alt KI-en endrer, står i admin med «Endret av KI-assistenten» og kan angres. Det som er vanskelig å angre (å legge ut et dropp, å slette, en e-post til følgerne), lager et forslag hun godkjenner i admin. KI-en får bare tilgang til hennes egen bonde, og en grense for hvor mye den kan gjøre i timen.

## Plantedata fra de store aktørene

Det går, men ikke ved å hente fritt fra nettsidene deres. Fakta som høyde, blomstringstid og farge kan ingen eie. Tekstene og bildene er derimot andres, og bilder av sorter er nettopp det foredlerne vil ha kontroll på. Forslag:

- **Avtaler med foredlere og grossister** (Danziger, Kolster og lignende) om å bruke katalogene deres, med navnet deres og lenke tilbake. De vil gjerne at sortene deres selges.
- **Fakta kan hentes og sjekkes av KI**, med lenke til kilden, og godkjennes før de står i biblioteket.
- Biblioteket er felles. Det en bonde legger inn, kommer alle til gode.

Ikke undersøkt: hvilke aktører som har kataloger eller data de deler.

## Underdomene: blomsteribyen.blomsterkollektivet.no

Lite verdt. Forslag: ikke lag det.

- **Det er ikke kortere eller lettere å huske.** `blomsteribyen.blomsterkollektivet.no` er 36 tegn, `blomsterkollektivet.no/bonde/blomster-i-byen` er 44. Begge er for lange til å si høyt, og QR-koden og Del-knappen gjør jobben uansett.
- **Det svekker søk.** Søkemotorene ser et underdomene som et eget nettsted. Bondesidene under `/bonde/` hjelper hverandre og forsiden. Spredt på hvert sitt underdomene gjør de det mindre.
- **Det koster drift.** Det trengs adresser for alle underdomener i DNS, sertifikater, og innlogging som virker på tvers.

Det bønder faktisk vil ha, er **sitt eget domene**: `blomsteribyen.no`. Det er et godt Pro-tilbud.

## Eget domene: hvor vanskelig

**Status: idé, lagt til side** (Marte 2026-12-20: «Vi lar det ligge. Om Cloudflare kompliserer, får vi kanskje endre på det etter hvert.»). Står her så vi vet hva det krever når det kommer opp igjen.

Marte 2026-12-20: er det vanskelig å vise én bonde på et eget domene, og å bygge det? To nivåer:

**1. Domenet sender videre til siden hennes.** Enkelt, og trenger ingen kode. De fleste domeneselskaper (for eksempel Domeneshop) har videresending: hun skriver inn `https://blomsterkollektivet.no/bonde/blomster-i-byen`, og den som skriver `blomsteribyen.no`, havner der. Vi trenger bare en veiledning i admin. Adressen i nettleseren blir vår.

**2. Siden vises på hennes domene.** Middels. Det trengs ingen ny tjener, men fem biter:

| Bit | Hva |
|---|---|
| Sertifikat og trafikk | Brannmuren vår slipper bare inn Cloudflare ([drift.md](drift.md)), så hennes domene må også gå gjennom Cloudflare. Cloudflare for SaaS gjør akkurat det: hun legger inn én CNAME-post hos domeneselskapet, vi registrerer domenet gjennom Cloudflares API, og Cloudflare lager sertifikatet. 100 domener er med i gratisplanen, så koster hvert 0,10 dollar i måneden ([Cloudflare](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/plans)) |
| Admin | Feltet «Eget domene» under Pro: hun skriver domenet, får posten hun skal legge inn, og ser status («Venter på at posten er lagt inn», «Aktiv»). En jobb sjekker status hos Cloudflare |
| Butikken (Next) | Ser hvilket domene forespørselen kom til. Er det et bondedomene, vises hennes side på `/`. Alt annet, som droppene, brettet, kassen og innloggingen, sendes til `blomsterkollektivet.no`. Da ligger handlekurv og innlogging på ett domene, og vi slipper informasjonskapsler på tvers |
| Søk | Siden har hennes domene som hovedadresse, og `/bonde/blomster-i-byen` sender videre dit. Da er det hennes domene søkemotorene lærer seg |
| Tjeneren | Caddy må ta imot alle domenene Cloudflare sender videre. Hvilket sertifikat Caddy da må vise med «Full (strict)», må prøves (*verifiser*). Cloudflare Tunnel, som [drift.md](drift.md) nevner for senere, fjerner det spørsmålet |

Ting å vite:

- **`www.blomsteribyen.no` er enklest.** En CNAME-post kan ikke stå på selve domenet (`blomsteribyen.no`) hos de fleste domeneselskaper, og Cloudflare for SaaS tar bare imot det i den dyreste planen (*verifiser*). Domenet uten `www` sender da videre til `www` hos domeneselskapet.
- **Hun eier domenet.** Glemmer hun å fornye det, slutter adressen å virke. Siden på `blomsterkollektivet.no` virker alltid.
- **E-post på domenet** er hennes sak, og påvirkes ikke.

Forslaget var nivå 1 med en gang, som en veiledning, og nivå 2 når det finnes Pro-bønder som ber om det. Ingen av delene lages nå.

## Spørsmål til Marte

- Nivåene: 200 kr og 4 % uten Pro, 3 % med Pro, og 1 490 kr i året.
- Skal kurs med betaling gå gjennom oss, med samme prosent som dropp, eller bare påmelding? Marte 2026-12-20: tas senere, det har risiko. Den enkleste måten er den samme som for dropp: kunden betaler til bondens egen Vipps i kassen vår, og vi fakturerer bonden for andelen vår. Da holder vi aldri pengene. Det som må løses, er avlysning og refusjon (bonden refunderer i Vipps), venteliste når det er fullt, og hva som skjer når kunden ikke kommer.
- Hvor mange bønder trengs før Pro gir mening? Det er ikke undersøkt hvor mange gårder det finnes i Norge.
