import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-341-380»: 40 sorter i 7 arter, til legg-inn-blomsterhoder-341-380.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-341-380.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "xerochrysum-bracteatum",
    "latinsk_navn": "Xerochrysum bracteatum",
    "navn": "Evighetsblomst",
    "andre_navn": [
      "Helichrysum bracteatum",
      "strawflower",
      "høststråblomst",
      "paper daisy"
    ],
    "slekt": {
      "handle": "evighetsblomst",
      "navn": "Evighetsblomst",
      "latinsk_navn": "Xerochrysum",
      "andre_navn": [
        "helichrysum"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 90,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig korgplante med stive, papiraktige blomsterblad som holder form og farge når de tørkes. Brukes både frisk i buketter og som tørkeblomst.",
    "dyrkerad": "Så inne 4 til 6 uker før utplanting. Frøene trenger lys for å spire og skal ikke dekkes. Spirer på 7 til 10 dager ved 21 til 24 °C. Herd og plant ut etter siste frost på solrik plass med 25 til 30 cm avstand. Toppe plantene for flere stilker, og gi støtte ved behov. Til snitt og tørking høstes blomsten når 2 til 3 lag kronblad har foldet seg ut, før midten synes.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "king-size",
        "navn": "King Size",
        "omtale": "Høytvoksende, godt forgreinet serie av høststråblomst med store, fylte blomster til snitt og tørking.",
        "foredler": "Takii"
      }
    ],
    "sorter": [
      {
        "handle": "dragon-fire",
        "navn": "Dragon Fire",
        "fullt_navn": "Dragon Fire",
        "andre_navn": [
          "Purple Red"
        ],
        "farge": "dyp vinrød, nesten svart",
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "tørkeblomst",
          "lange stilker"
        ],
        "omtale": "Fylte blomster i dyp vinrød, nesten svart farge, på lange og kraftige stilker. Helt åpne blomster viser en oransje midte. Brukes fersk i buketter og holder fargen godt som tørkeblomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/dragon-fire-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dragon Fire",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "king-size-formula-mixture",
        "navn": "Formula Mixture",
        "fullt_navn": "King Size Formula Mixture",
        "andre_navn": [
          "Formula Mix",
          "King Size Formula Mix"
        ],
        "farge": "blanding av hvitt, gult, oransje, rosa og rødt",
        "fargegrupper": [
          "hvit",
          "gul",
          "oransje",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "blanding",
          "tørkeblomst",
          "langt vaseliv"
        ],
        "omtale": "Frøblanding med papiraktige blomster i hvitt, gult, oransje, rosa og rødt. Står lenge i vase og passer i buketter, kranser, knappehullsblomster og hårpynt, fersk eller tørket. Bildet viser én av fargene.",
        "serie": "king-size",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/king-size-formula-mixture-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til King Size Formula Mixture",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "king-size-lemon-yellow",
        "navn": "Lemon Yellow",
        "fullt_navn": "King Size Lemon Yellow",
        "farge": "lys sitrongul",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "tørkeblomst"
        ],
        "omtale": "Fylte blomster i myk sitrongul på høye, godt forgreinede planter. Blomstene har en svak silkeglans og er pene både i knopp og helt åpne. Til snitt og tørking.",
        "serie": "king-size",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/king-size-lemon-yellow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til King Size Lemon Yellow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "orange-delight",
        "navn": "Orange Delight",
        "fullt_navn": "Orange Delight",
        "farge": "dyp appelsinoransje",
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "tørkeblomst"
        ],
        "omtale": "Fylte blomster i dyp appelsinoransje på høye, godt forgreinede planter. Til snitt og til tørre oppsatser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/orange-delight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Orange Delight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "orange-flame",
        "navn": "Orange Flame",
        "fullt_navn": "Orange Flame",
        "farge": "sterk oransje med innslag av rødt og gull",
        "fargegrupper": [
          "oransje",
          "rod"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "fylt",
          "tørkeblomst"
        ],
        "omtale": "Fylte blomster i sterk oransje med innslag av rødt og gull, på høye, godt forgreinede planter. Brukes fersk eller tørket i oppsatser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/orange-flame-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Orange Flame",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "king-size-raspberry-rose",
        "navn": "Raspberry Rose",
        "fullt_navn": "King Size Raspberry Rose",
        "farge": "bringebærrosa og kremet korall",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "tørkeblomst",
          "varierende farge"
        ],
        "omtale": "Fylte blomster i bringebærrosa og kremet korall på høye, godt forgreinede planter. Blomstene er litt mindre og kommer noen dager senere enn de andre fargene i King Size-serien. Til snitt og tørking.",
        "serie": "king-size",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/king-size-raspberry-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til King Size Raspberry Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seashells-mixed",
        "navn": "Seashells Mixed",
        "fullt_navn": "Seashells Mixed",
        "andre_navn": [
          "Seashells Mix"
        ],
        "farge": "blanding av lys rosa, aprikos, lys gul og elfenbenshvit",
        "fargegrupper": [
          "rosa",
          "oransje",
          "gul",
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "blanding",
          "fylt",
          "tørkeblomst"
        ],
        "omtale": "Frøblanding i pastell med lys rosa, aprikos, lys gul og elfenbenshvit. Fylte blomster på høye, godt forgreinede planter, til snitt og tørking. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/seashells-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seashells Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sultane-mixed",
        "navn": "Sultane Mixed",
        "fullt_navn": "Sultane Mixed",
        "andre_navn": [
          "Sultane Mix"
        ],
        "farge": "blanding av rosa, oransje, lilla, rødt, laks, gult og hvitt",
        "fargegrupper": [
          "rosa",
          "oransje",
          "lilla",
          "rod",
          "gul",
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "fylt",
          "store blomster",
          "tørkeblomst"
        ],
        "omtale": "Frøblanding med store, fylte blomster i rosa, oransje, lilla, rødt, laks, gult og hvitt på høye, godt forgreinede planter. Brukes fersk og tørket. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/sultane-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sultane Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "vintage-rose-pomegranate-mixed",
        "navn": "Vintage Rose & Pomegranate Mixed",
        "fullt_navn": "Vintage Rose & Pomegranate Mixed",
        "farge": "blanding av gammelrosa, sølvrosa og dyp granateplerød",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "blanding",
          "tørkeblomst"
        ],
        "omtale": "Frøblanding med blanke blomster i gammelrosa, sølvrosa og dyp granateplerød. Greinete stilker som tørker godt, til bed, snitt og tørre oppsatser. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/vintage-rose-pomegranate-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Vintage Rose & Pomegranate Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "vintage-white",
        "navn": "Vintage White",
        "fullt_navn": "Vintage White",
        "farge": "hvit til kremhvit",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt",
          "tørkeblomst"
        ],
        "omtale": "Fylte blomster i hvite og kremfargede toner med et antikt preg. Dekkbladene holder formen når blomsten tørker, og sorten brukes mye i bryllupsbinderi. Fin fersk, særlig før blomsten har åpnet seg helt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/vintage-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Vintage White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "physalis-alkekengi",
    "latinsk_navn": "Physalis alkekengi",
    "navn": "Japanlykt",
    "andre_navn": [
      "Alkekengi officinarum",
      "Physalis franchetii",
      "jødekirsebær",
      "Chinese lantern",
      "bladder cherry",
      "winter cherry"
    ],
    "slekt": {
      "handle": "japanlykt",
      "navn": "Japanlykt",
      "latinsk_navn": "Physalis",
      "andre_navn": [
        "physalis",
        "lyktslekta"
      ]
    },
    "familie": "Solanaceae",
    "levetid": "flerarig",
    "bruk": [
      "torkeblomst",
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 30,
    "herdighet": "H7",
    "kulde": "hardfor",
    "omtale": "Staude med store, eggformede blad og små, hvite blomster om sommeren. Om høsten vokser begeret ut til en oransjerød, papiraktig lykt rundt et rødt bær, og stilkene brukes mest tørket.",
    "dyrkerad": "Forkultiveres inne i februar–april, og frøene dekkes bare så vidt. Spiringen tar 7–10 dager ved 21–27 °C. Prikles i egne potter og plantes ut etter siste frost med ca. 30 cm avstand, i sol eller halvskygge. Planten sprer seg med utløpere og bør få et sted der den kan bre seg, eller deles ofte. Til tørking klippes stilkene når lyktene er klart oransje, og henges opp ned mørkt og luftig i noen uker. Bærene er giftige.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "physalis-alkekengi-var-franchetii",
        "navn": "Japanlykt",
        "fullt_navn": "Physalis alkekengi var. franchetii",
        "andre_navn": [
          "Physalis franchetii"
        ],
        "farge": "oransjerødt beger",
        "fargegrupper": [
          "oransje",
          "rod"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "arten",
          "tørkeblomst"
        ],
        "omtale": "Varieteten som dyrkes for lyktene: oransjerøde, oppblåste beger med et nett av fine årer rundt et rødt bær. Brukes som struktur i høst- og vinterbuketter, helst tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/physalis-alkekengi/physalis-alkekengi-var-franchetii-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Physalis alkekengi var. franchetii",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lunaria-annua",
    "latinsk_navn": "Lunaria annua",
    "navn": "Judaspenge",
    "andre_navn": [
      "judaspenger",
      "Lunaria biennis",
      "honesty",
      "Judas's penny"
    ],
    "slekt": {
      "handle": "judaspenge",
      "navn": "Judaspenge",
      "latinsk_navn": "Lunaria",
      "andre_navn": [
        "lunaria",
        "månefiolslekta"
      ]
    },
    "familie": "Brassicaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 15,
    "blomstring_fra": 5,
    "blomstring_til": 6,
    "herdighet": "H6",
    "kulde": "hardfor",
    "omtale": "Toårig plante med hjerteformede, tannete blad og klaser av lilla blomster sent på våren. Etter blomstringen kommer flate, runde skulper som tørker til sølvhvite, gjennomskinnelige skiver og brukes i tørrbuketter.",
    "dyrkerad": "Sås vår eller sommer, direkte 3 mm dypt eller enkeltvis i potter eller plugger, siden planten får pælerot og tåler omplanting dårlig. Tynn til 15 cm. Blomstrer andre året; tidlig sådde planter kan gi en mindre blomstring første år. Til tørking klippes stilkene i tørt vær i september–oktober og henges opp ned til de er helt tørre, før de ytre skulpeklappene gnis av. Arten kan spre seg med frø.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "chedglow",
        "navn": "Chedglow",
        "fullt_navn": "Chedglow",
        "andre_navn": [
          "Annua Chedglow"
        ],
        "farge": "lilla blomster og sjokoladebrune blad",
        "fargegrupper": [
          "lilla",
          "brun"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Lilla blomster på mørkt purpurfargede stilker over sjokoladebrune blad. Etterpå kommer sølvhvite, gjennomskinnelige frøskiver som kan tørkes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lunaria-annua/chedglow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chedglow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eschscholzia-californica",
    "latinsk_navn": "Eschscholzia californica",
    "navn": "Kaliforniavalmue",
    "andre_navn": [
      "california poppy",
      "sömntuta"
    ],
    "slekt": {
      "handle": "kaliforniavalmue",
      "navn": "Kaliforniavalmue",
      "latinsk_navn": "Eschscholzia",
      "andre_navn": [
        "eschscholzia",
        "kaliforniavalmueslekta"
      ]
    },
    "familie": "Papaveraceae",
    "levetid": "ettarig",
    "bruk": [
      "bed",
      "pollinator",
      "snittblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 20,
    "hoyde_cm_max": 40,
    "planteavstand_cm": 15,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 2,
    "vaseliv_dager_max": 2,
    "omtale": "Lav, ettårig valmue fra sørvestre Nord-Amerika med findelte, blågrønne blad og skålformede blomster. Brukes mest i bed, men kan plukkes til små buketter som står et par dager.",
    "dyrkerad": "Direktesås tynt i sol og veldrenert, mager jord etter siste frost og dekkes lett. Tynn til 15 cm. Spirer på 14 til 21 dager ved 16 til 18 grader. Tåler dårlig omplanting; sås den inne, bruk egne plugger 2 til 3 uker før siste frost og plant ut med hel rotklump. Gjødsle lite.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "thai-silk",
        "navn": "Thai Silk",
        "omtale": "Serie av kaliforniavalmuer med enkle eller oftest halvfylte blomster på 4 til 6 cm i krem, gult, oransje, rosa og rødt."
      }
    ],
    "sorter": [
      {
        "handle": "jelly-beans",
        "navn": "Jelly Beans",
        "fullt_navn": "Jelly Beans",
        "farge": "gyllen, korall, cerise, gul, rosa og fersken",
        "fargegrupper": [
          "gul",
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 30,
        "egenskaper": [
          "blanding",
          "lav"
        ],
        "omtale": "Lav, rikblomstrende frøblanding med silkeaktige blomster i gyllent, korall, cerise, gult, rosa og fersken. Passer best i bed og står bare et par dager i vase. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eschscholzia-californica/jelly-beans-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Jelly Beans",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "thai-silk-appleblossom-chiffon",
        "navn": "Appleblossom Chiffon",
        "fullt_navn": "Thai Silk Appleblossom Chiffon",
        "farge": "støvrosa og fersken med lysegul bunn",
        "fargegrupper": [
          "rosa",
          "gul"
        ],
        "egenskaper": [
          "fylt",
          "bølgete kronblad",
          "lav"
        ],
        "omtale": "Fylte blomster med tynne, lett bølgete kronblad i støvrosa og fersken, ofte med lysegul bunn og flere nyanser i samme blomst. Først og fremst en bedplante; i vase holder den omtrent to dager.",
        "serie": "thai-silk",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eschscholzia-californica/thai-silk-appleblossom-chiffon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Thai Silk Appleblossom Chiffon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "thai-silk-pink-champagne",
        "navn": "Pink Champagne",
        "fullt_navn": "Thai Silk Pink Champagne",
        "andre_navn": [
          "Pink Champagne"
        ],
        "farge": "lys champagnerosa med gyllent ferskenskjær",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "egenskaper": [
          "fylt",
          "lav"
        ],
        "omtale": "Fylte, silkeaktige blomster i lys champagnerosa med gyllent ferskenskjær på kremfarget bunn. Lav bedplante som kan gi korte stilker til små vaser.",
        "serie": "thai-silk",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eschscholzia-californica/thai-silk-pink-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Thai Silk Pink Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "salvia-canariensis",
    "latinsk_navn": "Salvia canariensis",
    "navn": "Kanarisk salvie",
    "andre_navn": [
      "Canary Island sage"
    ],
    "slekt": {
      "handle": "salvie",
      "navn": "Salvie",
      "latinsk_navn": "Salvia",
      "andre_navn": [
        "salvia"
      ]
    },
    "familie": "Lamiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 40,
    "kulde": "varmekjaer",
    "omtale": "Høyreist salvie med sølvgrå, filtete blad og store, luftige blomsteraks med lavendellilla blomster og rosa-lilla dekkblad. Flerårig, men må overvintres inne i Norge og dyrkes ellers som ettårig.",
    "dyrkerad": "Forkultiveres inne 6–8 uker før siste frost. Frøene trenger lys og dekkes bare lett; spiring tar 10–14 dager ved 20–22 °C. Plantes ut når faren for frost er over, i næringsrik, veldrenert jord i full sol. Kan toppes over 2–3 bladpar for tettere vekst, men trenger ikke oppbinding. Gjødsle hver 2.–3. uke og fjern visne blomster for lengre blomstring. Tåler varme og noe tørke.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "lancelot",
        "navn": "Lancelot",
        "fullt_navn": "Lancelot",
        "farge": "lavendellilla med rosa-lilla beger",
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [],
        "omtale": "Opprette blomsteraks med små lavendellilla blomster og mørkere, rosa-lilla til vinrøde beger over sølvgrått bladverk. Kraftig plante som gir struktur i bed, krukker og buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/salvia-canariensis/lancelot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lancelot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lepidium-sativum",
    "latinsk_navn": "Lepidium sativum",
    "navn": "Karse",
    "andre_navn": [
      "matkarse",
      "Persian cress"
    ],
    "slekt": {
      "handle": "karse",
      "navn": "Karse",
      "latinsk_navn": "Lepidium",
      "andre_navn": [
        "lepidium",
        "matkarseslekta"
      ]
    },
    "familie": "Brassicaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "spiselig"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 91,
    "hoyde_cm_max": 102,
    "planteavstand_cm": 10,
    "kulde": "hardfor",
    "omtale": "Ettårig plante som brukes som grønt fyll i buketter. Stive, greinete stilker med mange små, flate frøskulper i sølvgrønt kan brukes friske eller tørket, og bladene er spiselige med mild pepperaktig smak.",
    "dyrkerad": "Direktesås fra april så snart jorda kan bearbeides, ca. 6 mm dypt, og tynnes når de første ekte bladene kommer. Kan også forkultiveres 4–6 uker før utplanting ved 13–18 °C; spiring tar 5–10 dager. Så en ny rad hver andre uke for jevn høsting. Kan trenge støtte. Høstes når de fleste blomstene har satt skulper; høstes de for tidlig, henger de. Til tørking henges buntene opp ned varmt og tørt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "lepidium-sativum",
        "navn": "Karse",
        "fullt_navn": "Lepidium sativum",
        "andre_navn": [
          "Persian cress"
        ],
        "farge": "sølvgrønne frøskulper",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "arten",
          "tørkeblomst",
          "spiselig"
        ],
        "omtale": "Selve arten, dyrket for de luftige kvistene med små, flate, sølvgrønne frøskulper. Gir lett grønt fyll i buketter og kranser, frisk eller tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lepidium-sativum/lepidium-sativum-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lepidium sativum",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "callistephus-chinensis",
    "latinsk_navn": "Callistephus chinensis",
    "navn": "Kinaaster",
    "andre_navn": [
      "china aster",
      "annual aster",
      "sommaraster",
      "sommeraster"
    ],
    "slekt": {
      "handle": "kinaaster",
      "navn": "Kinaaster",
      "latinsk_navn": "Callistephus",
      "andre_navn": [
        "callistephus"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "omtale": "Ettårig korgplante med fylte eller halvfylte blomster i hvitt, rosa, lilla, blått, rødt og aprikos. Blomstrer fra midtsommer og utover høsten, og er en klassisk snittblomst. Noen typer er lave, andre høye og trenger støtte.",
    "dyrkerad": "Sås innendørs i februar til mars på overflaten av fuktig, godt drenert såjord, gjerne i pluggbrett, og dekkes tynt med vermikulitt. Spirer på 7 til 10 dager ved 18 til 21 grader. Prikles til egne potter etter om lag fem uker. Herdes og plantes ut når faren for frost er over. Høye sorter bør få støtte.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "azumi-xl",
        "navn": "Azumi XL",
        "omtale": "Kinaaster for snitt med svært store, helt fylte pomponblomster uten gul midte på lange, kraftige stilker.",
        "foredler": "Sakata"
      },
      {
        "handle": "balloon",
        "navn": "Balloon",
        "omtale": "Kinaaster for snitt med store, tette, kuppelformede blomster av innbøyde kronblad og langt vaseliv.",
        "foredler": "Satimex"
      },
      {
        "handle": "chrysanthemum-flowered",
        "navn": "Chrysanthemum Flowered",
        "omtale": "Kinaaster med store, fylte blomster av innbøyde kronblad som ligner krysantemum."
      },
      {
        "handle": "giant-quilled",
        "navn": "Giant Quilled",
        "omtale": "Kinaaster med store blomster av lange, smale, sammenrullede kronblad."
      },
      {
        "handle": "lady-coral",
        "navn": "Lady Coral",
        "omtale": "Høye kinaaster med tettfylte blomster av smale, innbøyde kronblad på kraftige, rette stilker, laget for snitt."
      }
    ],
    "sorter": [
      {
        "handle": "apple-blossom-time",
        "navn": "Apple Blossom Time",
        "fullt_navn": "Apple Blossom Time",
        "farge": "hvit til lys epleblomstrosa",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "snittsort"
        ],
        "omtale": "Fylte blomster med smale kronblad som åpner seg nesten hvite og går over til lys epleblomstrosa etter hvert som de eldes. Høye, forgreinede stilker som egner seg til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/apple-blossom-time-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apple Blossom Time",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricot-dream",
        "navn": "Apricot Dream",
        "fullt_navn": "Apricot Dream",
        "farge": "lys aprikos med kremgul tone",
        "fargegrupper": [
          "oransje",
          "gul"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "halvfylt",
          "snittsort"
        ],
        "omtale": "Fylte og halvfylte blomster i lys aprikos med en varm, kremgul tone og lett krummede kronblad. Blomstene er 6 til 8 cm og egner seg godt til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/apricot-dream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Dream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricot-panache",
        "navn": "Apricot Panache",
        "fullt_navn": "Apricot Panache",
        "farge": "aprikostoner",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "snittsort"
        ],
        "omtale": "Blanding av kinaaster i aprikostoner med tre blomsterformer: nåleformet, knappeformet og krysantemumlignende. Brukes til snitt og gir buketter i pastell. Bildet viser den knappeformede blomsten, med en tett tue av korte kronblad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/apricot-panache-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Panache",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "autumn-forest",
        "navn": "Autumn Forest",
        "fullt_navn": "Autumn Forest",
        "farge": "korall til gresskaroransje",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "snittsort"
        ],
        "omtale": "Kinaaster i en varm farge mellom korall og gresskar, med brede, bøyde kronblad som lysner mot midten. Sorten hører til en profesjonell serie av snittasters.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/autumn-forest-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Autumn Forest",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "azumi-xl-carnation-pink",
        "navn": "Carnation Pink",
        "fullt_navn": "Azumi XL Carnation Pink",
        "farge": "nellikrosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "store blomster",
          "lange stilker",
          "snittsort"
        ],
        "omtale": "Helt fylte pomponblomster i nellikrosa uten gul midte. Første blomst blir om lag 8 cm, de neste om lag 6 cm. Lange, kraftige stilker til snitt.",
        "serie": "azumi-xl",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/azumi-xl-carnation-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Azumi XL Carnation Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "balloon-chamois",
        "navn": "Chamois",
        "fullt_navn": "Balloon Chamois",
        "farge": "ferskenrosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "store blomster",
          "langt vaseliv",
          "snittsort"
        ],
        "omtale": "Store, kuppelformede blomster i ferskenrosa, 13 til 15 cm, på kraftige stilker. Holder seg minst to uker i vase og passer også i bed.",
        "serie": "balloon",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/balloon-chamois-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Balloon Chamois",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "balloon-purple",
        "navn": "Purple",
        "fullt_navn": "Balloon Purple",
        "farge": "morbærlilla",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "store blomster",
          "langt vaseliv",
          "snittsort"
        ],
        "omtale": "Store, fyldige blomster i morbærlilla med kronblad som bøyer seg inn mot midten. Hver plante gir 6 til 8 kraftige stilker, og blomstene holder lenge i vase.",
        "serie": "balloon",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/balloon-purple-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Balloon Purple",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "blackberry-surprise",
        "navn": "Blackberry Surprise",
        "fullt_navn": "Blackberry Surprise",
        "farge": "mørk lilla",
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "halvfylt",
          "snittsort"
        ],
        "omtale": "Fylte og halvfylte blomster i mørk bjørnebærlilla, 6 til 8 cm. Egner seg til snitt og i bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/blackberry-surprise-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blackberry Surprise",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "blueberry-fool",
        "navn": "Blueberry Fool",
        "fullt_navn": "Blueberry Fool",
        "farge": "mellomblå til blåfiolett",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "halvfylt",
          "snittsort"
        ],
        "omtale": "Fylte og halvfylte blomster i mellomblå som minner om krysantemum, 6 til 8 cm. Brukes til snitt og i bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/blueberry-fool-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blueberry Fool",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chrysanthemum-flowered-apricot",
        "navn": "Apricot",
        "fullt_navn": "Chrysanthemum Flowered Apricot",
        "farge": "myk aprikosrosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Svært store blomster i myk aprikosrosa med lange kronblad som krummer seg inn over midten. Hver plante gir 5 til 6 kraftige stilker til snitt.",
        "serie": "chrysanthemum-flowered",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/chrysanthemum-flowered-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chrysanthemum Flowered Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flamingo-at-sunset",
        "navn": "Flamingo At Sunset",
        "fullt_navn": "Flamingo At Sunset",
        "farge": "rosa fersken med gyllen midte",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Store, tettpakkede blomster som ligner krysantemum, i rosa fersken med en varm, gyllen midte. Blomstene blir 13 til 15 cm, og hver plante kan gi 10 til 15 blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/flamingo-at-sunset-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flamingo At Sunset",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "giant-quilled-champagne",
        "navn": "Champagne",
        "fullt_navn": "Giant Quilled Champagne",
        "farge": "blek pastellaprikos",
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "langt vaseliv",
          "snittsort"
        ],
        "omtale": "Nåleformede blomster i blek pastellaprikos med lange, sammenrullede kronblad, 10 til 15 cm. Sterke stilker og langt vaseliv.",
        "serie": "giant-quilled",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/giant-quilled-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Giant Quilled Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ice-cream-sorbet",
        "navn": "Ice Cream Sorbet",
        "fullt_navn": "Ice Cream Sorbet",
        "farge": "snøhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "snittsort"
        ],
        "omtale": "Snøhvite, krysantemumlignende blomster med mange lag mykt buede kronblad. Blomstene tåler vær godt, og sorten er laget for snitt og utstilling.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/ice-cream-sorbet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ice Cream Sorbet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "king-size-appleblossom",
        "navn": "King Size Appleblossom",
        "fullt_navn": "King Size Appleblossom",
        "farge": "kjølig lys rosa og hvit med gul midte",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Store, pionfylte blomster i sart, kjølig rosa og hvitt på lange stilker. Kronbladene skjuler midten først, og den gule midtskiven blir synlig når blomsten åpner seg helt. Fin som hovedblomst i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/king-size-appleblossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til King Size Appleblossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lady-coral-deep-red",
        "navn": "Deep Red",
        "fullt_navn": "Lady Coral Deep Red",
        "farge": "mørk roserød med purpurskjær",
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "snittsort",
          "langt vaseliv"
        ],
        "omtale": "Mørkt roserøde blomster med et magentaskjær og tette, avrundede hoder av innbøyde kronblad. Kraftige stilker og godt vaseliv.",
        "serie": "lady-coral",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/lady-coral-deep-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady Coral Deep Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "limoncello",
        "navn": "Limoncello",
        "fullt_navn": "Limoncello",
        "farge": "lys sitrongul",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Kuppelformede, lyst sitrongule blomster med tettpakkede kronblad. Tettpakkede blomster, 13 til 15 cm, som minner om krysantemum, og hver plante kan gi 10 til 15 blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/limoncello-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Limoncello",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lotus-flower",
        "navn": "Lotus Flower",
        "fullt_navn": "Lotus Flower",
        "farge": "sukkerrosa med aprikos- og honningskjær",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Sukkerrosa blomster med brede, buede kronblad og et honningfarget aprikosskjær inn mot midten. Tettpakkede blomster, 13 til 15 cm, som minner om krysantemum, og hver plante kan gi 10 til 15 blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/lotus-flower-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lotus Flower",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "moonstone",
        "navn": "Moonstone",
        "fullt_navn": "Moonstone",
        "farge": "røykfarget lavendelgrå med kremfarget midte",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Røykfargede, lavendelgrå blomster med et svakt kremfarget skjær i midten. Fyldig, krysantemumlignende form, laget for snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/moonstone-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Moonstone",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mother-of-pearl",
        "navn": "Mother of Pearl",
        "fullt_navn": "Mother of Pearl",
        "farge": "lys ferskenrosa med perlemorsskinn",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "snittsort"
        ],
        "omtale": "Fyldige blomster i lys ferskenrosa med et skinn som minner om perlemor. Krysantemumlignende form, laget for snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/mother-of-pearl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mother of Pearl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "phantom-of-the-opera",
        "navn": "Phantom of the Opera",
        "fullt_navn": "Phantom of the Opera",
        "farge": "rent hvit",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Rent hvite blomster med en tett, avrundet krans av innoverkrummede kronblad. Tettpakkede blomster, 13 til 15 cm, som minner om krysantemum, og hver plante kan gi 10 til 15 blomster. Passer i brudebuketter og oppsatser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/phantom-of-the-opera-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Phantom of the Opera",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sakura-cherry-blossom",
        "navn": "Sakura Cherry Blossom",
        "fullt_navn": "Sakura Cherry Blossom",
        "farge": "lys kirsebærrosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Lyst kirsebærrosa blomster med mange lag kronblad og litt dypere rosa i foldene. Tettpakkede blomster, 13 til 15 cm, som minner om krysantemum, og hver plante kan gi 10 til 15 blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/sakura-cherry-blossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sakura Cherry Blossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "salmon-gold",
        "navn": "Salmon Gold",
        "fullt_navn": "Salmon Gold",
        "farge": "gyllen lakserosa med oransje midte",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "store blomster",
          "snittsort"
        ],
        "omtale": "Store, gyllent lakserosa blomster med brede kronblad og varmere oransje toner i midten. Sterke stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/salmon-gold-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Salmon Gold",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "souffle-light-pink",
        "navn": "Souffle Light Pink",
        "fullt_navn": "Souffle Light Pink",
        "farge": "lys pastellrosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "tidlig",
          "snittsort",
          "langt vaseliv"
        ],
        "omtale": "Store, luftige og fylte blomster i lys pastellrosa med løse, bølgete kronblad som minner om peon. Tidlig, med godt vaseliv i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/souffle-light-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Souffle Light Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-341-380",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
