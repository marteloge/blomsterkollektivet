import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// DE 40 NYE BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-40-NYE»: 40 sorter i 24 arter, til legg-inn-blomsterhoder-40.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-40.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "amaranthus-caudatus",
    "latinsk_navn": "Amaranthus caudatus",
    "navn": "Reveamarant",
    "andre_navn": [
      "love-lies-bleeding",
      "revehale",
      "amarant"
    ],
    "slekt": {
      "handle": "amarant",
      "navn": "Amarant",
      "latinsk_navn": "Amaranthus",
      "andre_navn": [
        "amaranthus"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 152,
    "planteavstand_cm": 30,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig amarant med lange, hengende blomsterdusker. Brukes i buketter og større oppsatser, og duskene kan tørkes.",
    "dyrkerad": "Så inne 4–6 uker før utplanting ved 20–24 °C, og dekk frøet bare lett, for det spirer i lys. Kan også direktesås når jorda er varm. Plant ut når frostfaren er over, med ca. 30 cm avstand eller tettere til snitt. Topping gir flere og mindre dusker. Fjern bladene på stilken ved høsting. Heng duskene luftig og tørt for tørking.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "emerald-tassels",
        "navn": "Emerald Tassels",
        "fullt_navn": "Emerald Tassels",
        "farge": "limegrønn",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 152,
        "egenskaper": [
          "hengende dusker",
          "tørkes"
        ],
        "omtale": "Lange, hengende dusker i limegrønt. Ved tørking går fargen mot lys brun, men holder seg en stund om duskene håndteres varsomt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/amaranthus-caudatus/emerald-tassels-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Emerald Tassels",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mira",
        "navn": "Mira",
        "fullt_navn": "Mira",
        "farge": "eplegrønn, gammelrosa og burgunder",
        "fargegrupper": [
          "gronn",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "hengende dusker",
          "varierende farge",
          "tørkes"
        ],
        "omtale": "Hengende dusker der fargen varierer fra plante til plante, fra eplegrønt via gammelrosa til burgunder. Kan tørkes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/amaranthus-caudatus/mira-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mira",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "ammi-majus",
    "latinsk_navn": "Ammi majus",
    "andre_navn": [
      "bishop's weed",
      "false Queen Anne's lace",
      "bullwort",
      "slöjsilja"
    ],
    "slekt": {
      "handle": "ammi",
      "navn": "Ammi",
      "latinsk_navn": "Ammi"
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 91,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Ettårig skjermplante med luftige, hvite skjermer over fint delt bladverk. Mye brukt som fyllblomst i buketter og trekker til seg bier og sommerfugler.",
    "dyrkerad": "Så i mars–mai eller sent i august–september. Planten har lang pælerot og tåler dårlig omplanting, så så i dype potter eller pluggbrett 4–8 uker før utplanting, eller direkte på voksestedet. Dekk frøet høyst 1 mm. Spirer på 7–21 dager. Tynn eller plant med 20–30 cm avstand. Kan trenge støtte på vindutsatte steder. Høst når rundt 80 % av blomstene i skjermen er åpne. Saften kan irritere huden.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "graceland",
        "navn": "Graceland",
        "fullt_navn": "Graceland",
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "luftige skjermer"
        ],
        "omtale": "Hvite, kniplingsaktige skjermer på høye stilker. Passer midt eller bak i bedet og som fyllblomst i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ammi-majus/graceland-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Graceland",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "ammi-visnaga",
    "latinsk_navn": "Ammi visnaga",
    "navn": "Tannstikke",
    "andre_navn": [
      "Visnaga daucoides",
      "toothpickweed",
      "bishop's flower"
    ],
    "slekt": {
      "handle": "ammi",
      "navn": "Ammi",
      "latinsk_navn": "Ammi"
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 127,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "omtale": "Ettårig skjermplante med tette, hvelvede skjermer av hvite blomster og fint delt bladverk. Brukes som fyllblomst i buketter.",
    "dyrkerad": "Kan direktesås under 1 cm dypt; spirer på 3–10 dager ved 10–20 °C. Ellers som Ammi majus: så i dype potter 4–8 uker før utplanting, siden planten tåler dårlig omplanting, og plant ut etter siste frost. Høst når de fleste blomstene i skjermen er åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "casablanca",
        "navn": "Casablanca",
        "fullt_navn": "Casablanca",
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 13,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 127,
        "egenskaper": [
          "store skjermer",
          "sterke stilker"
        ],
        "omtale": "Hvite, hvelvede skjermer på 10–13 cm, større enn hos Ammi majus. Stive, rette stilker uten sideskudd.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ammi-visnaga/casablanca-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Casablanca",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "anemone-coronaria",
    "latinsk_navn": "Anemone coronaria",
    "navn": "Kronsymre",
    "andre_navn": [
      "anemone",
      "italiensk anemone",
      "poppy anemone"
    ],
    "slekt": {
      "handle": "anemone",
      "navn": "Anemone",
      "latinsk_navn": "Anemone"
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 25,
    "hoyde_cm_max": 38,
    "blomstring_fra": 3,
    "blomstring_til": 5,
    "kulde": "halvhardfor",
    "omtale": "Knollplante med store skålformede blomster på lange stilker, mye brukt i buketter. De italienske seriene fra Biancheri finnes både med enkle blomster (Mistral) og fylte blomster (Levante).",
    "dyrkerad": "Knollene sendes tørre og kan lagres tørt til du vil starte dem. Bløtlegg i minst 8 timer, gjerne 12 timer i vann under 12 grader, til de har svellet til 3–4 ganger størrelsen. Plant i godt drenert jord eller store potter, ca. 16–20 knoller per kvadratmeter. Gi skygge de første fire ukene så jorda holder seg kjølig. De trives best ved 4–9 grader om natta og rundt 15 grader om dagen, og tåler litt frost så lenge røttene holder seg rundt 8 grader. Sørg for godt lys og god luftsirkulasjon. La bladene visne etter blomstring, ta opp knollene og lagre dem tørt.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "mistral",
        "navn": "Mistral",
        "omtale": "Italienske anemoner med enkle blomster i mange avstemte farger.",
        "foredler": "Biancheri Creazioni"
      },
      {
        "handle": "levante",
        "navn": "Levante",
        "omtale": "Biancheris eneste anemonelinje med helt fylte blomster, i åtte farger fra hvit til rosa, fuksia, rød og lyseblå.",
        "foredler": "Biancheri Creazioni"
      }
    ],
    "sorter": [
      {
        "handle": "levante-bianco",
        "navn": "Bianco",
        "fullt_navn": "Levante Bianco",
        "serie": "levante",
        "farge": "hvit med grønn midte",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "fylt",
          "store blomster",
          "tidlig"
        ],
        "omtale": "Store, fylte blomster med mange lag hvite kronblad og grønt hjerte. Onings beskriver fargen som svakt brukket hvit.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/levante-bianco-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Levante Bianco",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mistral-fuchsia",
        "navn": "Fuchsia",
        "fullt_navn": "Mistral Fuchsia",
        "serie": "mistral",
        "farge": "klar rosa med mørk, nesten svart øye",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "enkel blomst",
          "mørkt øye"
        ],
        "omtale": "Sterkt rosa kronblad rundt et mørkt øye i blåsvart. En av de mest knallfargede i serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-fuchsia-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Fuchsia",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mistral-magenta",
        "navn": "Magenta",
        "fullt_navn": "Mistral Magenta",
        "serie": "mistral",
        "farge": "dyp magenta med lys lilla midte",
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Kraftig magentafarget anemone med et lyst lilla parti rundt midten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-magenta-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Magenta",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mistral-pinkie",
        "navn": "Pinkie",
        "fullt_navn": "Mistral Pinkie",
        "serie": "mistral",
        "farge": "varm korallrosa som blir hvit inn mot midten",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "enkel blomst",
          "toneskifte"
        ],
        "omtale": "Korallrosa kronblad som går over i hvitt mot midten. En lysere og varmere rosa enn Fuchsia og Magenta.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-pinkie-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Pinkie",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "campanula-medium",
    "latinsk_navn": "Campanula medium",
    "navn": "Mariaklokke",
    "andre_navn": [
      "canterbury bells",
      "Campanula medium calycanthema"
    ],
    "slekt": {
      "handle": "campanula",
      "navn": "Campanula",
      "latinsk_navn": "Campanula",
      "andre_navn": [
        "klokke",
        "bellflower"
      ]
    },
    "familie": "Campanulaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "hoyde_cm_min": 70,
    "hoyde_cm_max": 80,
    "omtale": "Høy klokkeblomst med store, oppadvendte klokker. Champion-typene brukes mest som snittblomst.",
    "dyrkerad": "Overflatesås inne, frøene er lysspirere og skal ikke dekkes. Spiring tar 14 til 28 dager. Prikles i egne potter og plantes ut med 30 til 38 cm avstand når frostfaren er over.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "champion",
        "navn": "Champion",
        "omtale": "F1-serie av mariaklokke for snitt, med jevn vekst og oppadvendte klokker, rundt 70 til 80 cm høy.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "champion-i-lavender",
        "navn": "I Lavender",
        "fullt_navn": "Champion I Lavender",
        "serie": "champion",
        "farge": "myk lavendel",
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Myke lavendelfargede klokker som vender oppover. Sakata selger fargen som Champion Lavender.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/campanula-medium/champion-i-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Champion I Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "champion-ii-pink",
        "navn": "II Pink",
        "fullt_navn": "Champion II Pink",
        "serie": "champion",
        "farge": "sukkerrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Sukkerrosa, oppadvendte klokker. Sakata selger fargen som Champion Pink.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/campanula-medium/champion-ii-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Champion II Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "celosia-argentea",
    "latinsk_navn": "Celosia argentea",
    "andre_navn": [
      "Celosia spicata",
      "wheat celosia"
    ],
    "slekt": {
      "handle": "celosia",
      "navn": "Celosia",
      "latinsk_navn": "Celosia"
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol"
    ],
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "dyrkerad": "Så tidlig på våren ved 18–23 °C og dekk lett. Spirer innen to uker. Planten danner pælerot og tåler dårlig rotskade, så så i pluggbrett eller potter og plant ut før røttene fyller potten. Hold jevnt fuktig de første ukene etter utplanting. Høst når over halvparten av blomstene på stilken er åpne, og fjern mye av bladene.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "celway",
        "navn": "Celway",
        "omtale": "Hvetecelosia der én spiss hovedtopp omgis av flere mindre, på sterke stilker til snitt.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "celway-salmon",
        "navn": "Salmon",
        "fullt_navn": "Celway Salmon",
        "serie": "celway",
        "farge": "lakserosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "spisse aks"
        ],
        "omtale": "Spiss, lakserosa hovedtopp på 5–10 cm omgitt av flere mindre aks. Passer godt inn i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/celway-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Celway Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lathyrus-odoratus",
    "latinsk_navn": "Lathyrus odoratus",
    "navn": "Erteblomst",
    "andre_navn": [
      "sweet pea",
      "luktärt"
    ],
    "slekt": {
      "handle": "erteblomst",
      "navn": "Erteblomst",
      "latinsk_navn": "Lathyrus",
      "andre_navn": [
        "lathyrus"
      ]
    },
    "familie": "Fabaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 180,
    "hoyde_cm_max": 200,
    "planteavstand_cm": 20,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 5,
    "omtale": "Ettårig klatreplante med duftende, ertelignende blomster på lange stilker. Dyrkes mest til snitt og er populær i bryllupsbuketter.",
    "dyrkerad": "Så inne fra slutten av februar i dype potter, gjerne to frø per potte rundt 2 cm dypt. Spiring tar opptil tre uker. Hold småplantene kjølig så de setter rot. Topp når planten er 10 til 15 cm. Plant ut med 15 til 25 cm avstand ved høy, solid støtte og bind opp tidlig. Vann jevnlig og plukk alle blomster så planten ikke setter frø.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "albutt-blue",
        "navn": "Albutt Blue",
        "fullt_navn": "Albutt Blue",
        "farge": "hvit med lys lavendelblå tegning langs kanten",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "bølgete kronblad"
        ],
        "omtale": "Hvite, bølgete blomster der lys lavendelblått ligger som et slør inn fra kanten. Mengden blått varierer fra blomst til blomst. Sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/albutt-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Albutt Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "enchante",
        "navn": "Enchanté",
        "fullt_navn": "Enchanté",
        "andre_navn": [
          "Enchante"
        ],
        "farge": "kirsebærrosa, krem og lys lavendel",
        "fargegrupper": [
          "rosa",
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "trefarget",
          "moderne grandiflora"
        ],
        "omtale": "Trefarget blomst i kirsebærrosa, krem og lys lavendel, så en bunt ser ut som flere sorter. Foredlet av Keith Hammett i New Zealand. Middels sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/enchante-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Enchanté",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mollie-rilstone",
        "navn": "Mollie Rilstone",
        "fullt_navn": "Mollie Rilstone",
        "farge": "kremhvit med dus aprikosrosa kant",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "picotee"
        ],
        "omtale": "Kremhvite blomster med myk aprikosrosa kant langs kronbladene. Sterke, lange stilker og sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/mollie-rilstone-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mollie Rilstone",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "nimbus",
        "navn": "Nimbus",
        "fullt_navn": "Nimbus",
        "farge": "hvit med flekker og striper i blått til mørk aubergine",
        "fargegrupper": [
          "hvit",
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "flekket"
        ],
        "omtale": "Hvit grunn med uregelmessige flekker i blått, gråblått og mørk aubergine, av og til med et rosa skjær. Fargen varierer mye. Middels sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/nimbus-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Nimbus",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lysimachia-atropurpurea",
    "latinsk_navn": "Lysimachia atropurpurea",
    "andre_navn": [
      "purple loosestrife",
      "loosestrife",
      "Lysimachia beaujolais"
    ],
    "slekt": {
      "handle": "fredlos",
      "navn": "Fredløs",
      "latinsk_navn": "Lysimachia",
      "andre_navn": [
        "fredløsslekta",
        "lysimachia"
      ]
    },
    "familie": "Primulaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "blomstring_fra": 5,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Kortlivet staude fra Balkan som danner tuer med sølvgrønne, smale blad med bølget kant. Små vinrøde til mørk purpur blomster sitter i slanke, buede aks over lang tid.",
    "dyrkerad": "Så tynt i brett mai–august ved 18–21 grader. Spiringen er langsom og tar 30–60 dager. Prikle når frøplantene er ca. 8 cm og dyrk videre frostfritt. Herd i 10–14 dager og plant ut i sol eller halvskygge når plantene er ca. 15 cm. Trives i fuktig, humusrik jord.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "beaujolais",
        "navn": "Beaujolais",
        "fullt_navn": "Beaujolais",
        "farge": "vinrød til mørk purpur",
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blomsteraks",
          "sølvgrått bladverk"
        ],
        "omtale": "Buede aks med små, mørkt vinrøde blomster over sølvgrønt bladverk. Uvanlig farge som passer godt som snittblomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lysimachia-atropurpurea/beaujolais-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Beaujolais",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "rhodanthe-chlorocephala",
    "latinsk_navn": "Rhodanthe chlorocephala",
    "andre_navn": [
      "Helipterum roseum",
      "Rhodanthe chlorocephala subsp. rosea",
      "Acroclinium",
      "paper daisy",
      "everlasting",
      "immortelle"
    ],
    "slekt": {
      "handle": "helipterum",
      "navn": "Helipterum",
      "latinsk_navn": "Rhodanthe",
      "andre_navn": [
        "rhodanthe"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 18,
    "kulde": "varmekjaer",
    "omtale": "Ettårig papirblomst fra Sørvest-Australia med smale, grågrønne blad og oppadvendte kurvblomster med tørre, papiraktige svøpblad. Forgreiner seg fra basis med tynne stilker. Står lenge i vase og tørker godt.",
    "dyrkerad": "Forkultiveres inne 6–8 uker før siste frost ved 18–24 °C; spirer på 1–3 uker. Lysspirer: strø frøet på overflaten eller dekk svært lett. Plant ut etter siste frost i sol på veldrenert, gjerne sandig og mager jord; tåler tørke. Kan også sås rett ut etter siste frost. Johnny's anbefaler 15–20 cm mellom plantene, Seedaholic 25–30 cm. Høst før blomstene er helt åpne, de åpner seg videre etter snitt. Heng opp med hodet ned for tørking.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "pierrot",
        "navn": "Pierrot",
        "omtale": "Papirblomster med mørk, nesten svart midte og hvite eller rosarøde svøpblad."
      }
    ],
    "sorter": [
      {
        "handle": "pierrot-red",
        "navn": "Red",
        "fullt_navn": "Pierrot Red",
        "serie": "pierrot",
        "farge": "dyp rosarød med svart midte",
        "fargegrupper": [
          "rod",
          "rosa",
          "svart"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "tørkeblomst",
          "mørk midte"
        ],
        "omtale": "Rosarøde, papiraktige svøpblad rundt en svart midte; en liten andel blomster har gyllen midte. Blomstene er 3–5 cm og vender oppover.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rhodanthe-chlorocephala/pierrot-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pierrot Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pierrot-white",
        "navn": "White",
        "fullt_navn": "Pierrot White",
        "serie": "pierrot",
        "andre_navn": [
          "Pierrot"
        ],
        "farge": "hvit med mørk midte",
        "fargegrupper": [
          "hvit",
          "svart"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "tørkeblomst",
          "mørk midte"
        ],
        "omtale": "Hvite, papiraktige svøpblad rundt en mørk midte, blomster omtrent 2,5 cm. Blomstene vender oppover.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rhodanthe-chlorocephala/pierrot-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pierrot White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "cynoglossum-amabile",
    "latinsk_navn": "Cynoglossum amabile",
    "navn": "Kinesisk forglemmegei",
    "andre_navn": [
      "Chinese forget-me-not"
    ],
    "slekt": {
      "handle": "hundetunge",
      "navn": "Hundetunge",
      "latinsk_navn": "Cynoglossum",
      "andre_navn": [
        "cynoglossum"
      ]
    },
    "familie": "Boraginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "pollinator",
      "krukke"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "planteavstand_cm": 23,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "dyrkerad": "Så inne 6–8 uker før siste frost, eller direkte like før siste frost, ca. 5 mm dypt. Frøet spirer i mørke ved 18–22 °C på 5–10 dager. Plant ut etter frostfaren. Topp når plantene er ca. 20 cm. Høst i kjølig vær når en firedel av blomstene er åpne, og dypp stilkendene raskt i kokende vann.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "mystic-pink",
        "navn": "Mystic Pink",
        "fullt_navn": "Mystic Pink",
        "farge": "myk rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "lange aks"
        ],
        "omtale": "Rosa form av kinesisk forglemmegei med lange aks av små, myke rosa blomster. Brukes som fyllblomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cynoglossum-amabile/mystic-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mystic Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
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
        "handle": "thai-silk-chiffon-apricot",
        "navn": "Chiffon Apricot",
        "fullt_navn": "Thai Silk Chiffon Apricot",
        "serie": "thai-silk",
        "andre_navn": [
          "Apricot Chiffon",
          "Apricot Flambeau"
        ],
        "farge": "aprikos, fersken og korall",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 30,
        "egenskaper": [
          "halvfylt",
          "bølgete kronblad",
          "lav"
        ],
        "omtale": "Lav sort med blomster i aprikos, fersken og korall. RHS beskriver halvfylte, gule blomster med rosa og oransje skjær.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eschscholzia-californica/thai-silk-chiffon-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Thai Silk Chiffon Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "centaurea-cyanus",
    "latinsk_navn": "Centaurea cyanus",
    "navn": "Kornblomst",
    "andre_navn": [
      "cornflower",
      "blåklint"
    ],
    "slekt": {
      "handle": "knoppurt",
      "navn": "Knoppurt",
      "latinsk_navn": "Centaurea",
      "andre_navn": [
        "centaurea"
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 5,
    "omtale": "Ettårig sommerblomst med små blomsterhoder på slanke, forgreinede stilker. Gir lett fyll og bevegelse i engpregede buketter og kan tørkes.",
    "dyrkerad": "Så direkte i bedet om våren når jorda er lagelig, på solrik plass med godt drenert jord. Vann først, legg frøene på overflaten og trykk lett, dekk bare svært tynt. Hold fuktig til spiring. Til snitt kan de stå 3–5 cm fra hverandre i raden; gi mer plass for bredere planter. Vindutsatte rader kan trenge støtte. Høst når blomstene akkurat har åpnet seg, gjerne hele stilker langt nede. Til tørking henges små bunter opp ned luftig og tørt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "ball-blue",
        "navn": "Ball Blue",
        "fullt_navn": "Ball Blue",
        "andre_navn": [
          "Kornblomst blå"
        ],
        "farge": "kornblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Klassisk kornblå kornblomst med fylte blomsterhoder. Egner seg både til snitt og tørking.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/ball-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ball Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "centaurea-moschata",
    "latinsk_navn": "Centaurea moschata",
    "navn": "Duftknoppurt",
    "andre_navn": [
      "Amberboa moschata",
      "Centaurea imperialis",
      "sweet sultan",
      "moschus-flockenblume"
    ],
    "slekt": {
      "handle": "knoppurt",
      "navn": "Knoppurt",
      "latinsk_navn": "Centaurea",
      "andre_navn": [
        "centaurea"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator",
      "torkeblomst",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 70,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "hardfor",
    "omtale": "Ettårig, busket plante med grågrønne, delte blad og store, duftende blomsterhoder med frynsete randkroner. Brukes i bed og til snitt.",
    "dyrkerad": "Så helst direkte 5 mm dypt, siden planten tåler omplanting dårlig. Inne kan den forkultiveres i februar–april ved 10–15 °C; spiring tar 14–28 dager. Plant ut etter siste frost med ca. 25 cm avstand, og ikke for tett. Kan trenge lett støtte. Fjern visne blomster for lengre blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "the-bride",
        "navn": "The Bride",
        "fullt_navn": "The Bride",
        "andre_navn": [
          "Imperialis The Bride"
        ],
        "farge": "hvit til kremhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "duft",
          "frynsete blomst"
        ],
        "omtale": "Store, luftige hvite blomster med søt duft. Passer i bed og er god til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-moschata/the-bride-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til The Bride",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "cosmos-bipinnatus",
    "latinsk_navn": "Cosmos bipinnatus",
    "navn": "Pyntekorg",
    "andre_navn": [
      "cosmos"
    ],
    "slekt": {
      "handle": "kosmos",
      "navn": "Kosmos",
      "latinsk_navn": "Cosmos",
      "andre_navn": [
        "cosmos"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 35,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 6,
    "omtale": "Ettårig sommerblomst med fint delte blad og enkle eller fylte korger på lange stilker. Blomstrer rikt fra sommer til høst når den høstes jevnlig.",
    "dyrkerad": "Så enkeltvis i plugg inne, dekk med rundt 5 mm jord. Spirer på en til tre uker ved 15 til 20 grader. Regn 4 til 6 uker fra såing til utplanting etter siste frost. Topp over 2 til 3 bladpar, gi rundt 35 cm avstand og støtte. Høst ved begynnende blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "fizzy",
        "navn": "Fizzy",
        "omtale": "Serie av pyntekorg med halvfylte blomster."
      }
    ],
    "sorter": [
      {
        "handle": "fizzy-rose-picotee",
        "navn": "Rose Picotee",
        "fullt_navn": "Fizzy Rose Picotee",
        "serie": "fizzy",
        "farge": "hvit til lys rosa med mørk rosarød kant",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "picotee",
          "halvfylt"
        ],
        "omtale": "Halvfylte blomster med hvit til lys rosa grunn og mørk rosarød kant på hvert kronblad. Sterke stilker til snitt. Blomstrer fra sommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/fizzy-rose-picotee-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fizzy Rose Picotee",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rubenza",
        "navn": "Rubenza",
        "fullt_navn": "Rubenza",
        "farge": "varm bringebærrød",
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Enkel blomst i varm bringebærrød farge som skiller seg fra de lysere cosmossortene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/rubenza-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rubenza",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "matthiola-incana",
    "latinsk_navn": "Matthiola incana",
    "navn": "Levkøy",
    "andre_navn": [
      "stock",
      "gilly flower"
    ],
    "slekt": {
      "handle": "levkoy",
      "navn": "Levkøy",
      "latinsk_navn": "Matthiola",
      "andre_navn": [
        "matthiola"
      ]
    },
    "familie": "Brassicaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "omtale": "Duftende blomsterspir på kraftige stilker, verdsatt som snittblomst.",
    "dyrkerad": "Så på overflaten og dekk lett med vermikulitt. Spirer på 7 til 10 dager ved 18 til 20 grader. Senk temperaturen til 5 til 8 grader når frøplantene er oppe; de lyseste plantene gir oftest fylte blomster. Plant ut etter siste frost.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "stox",
        "navn": "StoX",
        "omtale": "Serie med treaktige stilker der fylte planter lett kan sorteres ut, slik at alle blir fylte."
      }
    ],
    "sorter": [
      {
        "handle": "stox-romance-antique-rose",
        "navn": "Romance Antique Rose",
        "fullt_navn": "StoX Romance Antique Rose",
        "serie": "stox",
        "farge": "støvet gammelrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "duft"
        ],
        "omtale": "Fylte blomster i støvet gammelrosa, noen nyanser lysere enn Vintage Brown.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/stox-romance-antique-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til StoX Romance Antique Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eustoma-grandiflorum",
    "latinsk_navn": "Eustoma grandiflorum",
    "andre_navn": [
      "lisianthus",
      "prairie gentian"
    ],
    "slekt": {
      "handle": "lisianthus",
      "navn": "Lisianthus",
      "latinsk_navn": "Eustoma",
      "andre_navn": [
        "eustoma"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol"
    ],
    "dyrkerad": "Krevende og langsom fra frø. Så på overflaten i februar–april ved 21–24 °C uten å dekke frøet, for det trenger lys. Spirer på 10–20 dager. Hold jevnt fuktig. Unngå høy varme tidlig, for det kan gi rosettdannelse. Plant ut ved fire varige blad. Liker ikke sur jord. Støttenett hjelper.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "arena",
        "navn": "Arena",
        "omtale": "F1-serie med fylte blomster på ca. 8 cm og sterke stilker, til snitt.",
        "foredler": "Takii"
      },
      {
        "handle": "rosanne",
        "navn": "Rosanne"
      }
    ],
    "sorter": [
      {
        "handle": "arena-apricot",
        "navn": "Apricot",
        "fullt_navn": "Arena Apricot",
        "serie": "arena",
        "farge": "varm aprikos",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt"
        ],
        "omtale": "Helt fylte blomster i varm aprikos på sterke stilker. Til buketter og oppsatser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/arena-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Arena Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rosanne-black-pearl",
        "navn": "Black Pearl",
        "fullt_navn": "Rosanne Black Pearl",
        "serie": "rosanne",
        "farge": "mørk aubergine",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid",
          "kruset kronblad"
        ],
        "omtale": "En av de mørkeste lisianthus, med krusete blomster i dyp aubergine.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/rosanne-black-pearl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rosanne Black Pearl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "dianthus-barbatus",
    "latinsk_navn": "Dianthus barbatus",
    "navn": "Busknellik",
    "andre_navn": [
      "sweet william",
      "borstnejlika",
      "studenternellike"
    ],
    "slekt": {
      "handle": "nellik",
      "navn": "Nellik",
      "latinsk_navn": "Dianthus",
      "andre_navn": [
        "dianthus"
      ]
    },
    "familie": "Caryophyllaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 25,
    "kulde": "hardfor",
    "vaseliv_dager_min": 14,
    "vaseliv_dager_max": 21,
    "omtale": "Toårig nellik med mange små blomster samlet i tette, runde hoder på stive stilker. Svært holdbar i vase og nyttig som fyll og støtte i buketter. Moderne snittserier som Sweet blomstrer første året uten kuldeperiode.",
    "dyrkerad": "Så innendørs tidlig på våren for blomstring samme år, f.eks. i begynnelsen av mars. Frøene spirer på 7–14 dager ved 18–22 grader, trenger lys og skal knapt dekkes. Hold jevnt fuktig. Prikle i egne potter og dyrk videre kjølig, rundt 10–13 grader, så plantene forgrener seg og blir kraftige. Herd og plant ut i full sol i næringsrik, veldrenert jord, ca. 20–25 cm mellom plantene. Toppes og bindes normalt ikke opp i hagen. Høst når de første blomstene i hodet åpner seg; den tåler også å høstes langt ut i blomstringen. Blomstene er følsomme for etylen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "sweet",
        "navn": "Sweet",
        "omtale": "F1-serie av busknellik for snitt som blomstrer første år uten kuldeperiode, med jevn høyde, duft og 13 farger.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "sweet-black-cherry",
        "navn": "Black Cherry",
        "fullt_navn": "Sweet Black Cherry",
        "serie": "sweet",
        "farge": "dyp mørkerød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "F1-hybrid",
          "duft",
          "blomstrer første år",
          "pelletert frø"
        ],
        "omtale": "Svært mørk rød busknellik med tette, runde blomsterhoder på kraftige stilker. Gir dybde og kontrast mot lysere blomster i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-barbatus/sweet-black-cherry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweet Black Cherry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sweet-white",
        "navn": "White",
        "fullt_navn": "Sweet White",
        "serie": "sweet",
        "farge": "rent hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "F1-hybrid",
          "duft",
          "blomstrer første år",
          "uten grå støvbærere"
        ],
        "omtale": "Rent hvite blomster i tette, runde hoder på stive stilker. Støvbærerne er ikke grå, så hodene virker helt hvite.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-barbatus/sweet-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweet White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "nigella-damascena",
    "latinsk_navn": "Nigella damascena",
    "navn": "Jomfruen i det grønne",
    "andre_navn": [
      "jomfrugrønn",
      "damaskussvartfrø",
      "love-in-a-mist",
      "jungfrun i det gröna",
      "jomfru i det grønne"
    ],
    "slekt": {
      "handle": "nigella",
      "navn": "Nigella",
      "latinsk_navn": "Nigella",
      "andre_navn": [
        "svartfrø"
      ]
    },
    "familie": "Ranunculaceae",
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
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 15,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Busket sommerblomst fra Middelhavsområdet med dillaktig bladverk og enkle eller fylte blomster i blått, hvitt eller rosa, omgitt av et fint oppdelt svøp. Oppblåste frøkapsler følger etter blomstringen og kan tørkes. God i bed og som snittblomst.",
    "dyrkerad": "Så helst rett på voksestedet om våren i veldrenert, jevnt fuktig og næringsrik jord på solrik plass. Tynn til 10–15 cm. Kan også forkultiveres i 15–20 grader sent på vinteren, prikles i små potter og plantes ut når de er etablert. Hele planten, særlig frøene, inneholder giftige alkaloider.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "miss-jekyll-light-blue",
        "navn": "Miss Jekyll Light Blue",
        "fullt_navn": "Miss Jekyll Light Blue",
        "andre_navn": [
          "Miss Jekyll"
        ],
        "farge": "himmelblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "halvfylt",
          "dekorative frøkapsler"
        ],
        "omtale": "Klassisk, halvfylt lyseblå nigella over fint delt grønt bladverk. Egner seg til snitt, og både blomster og frøkapsler kan tørkes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nigella-damascena/miss-jekyll-light-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Miss Jekyll Light Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "nigella-papillosa",
    "latinsk_navn": "Nigella papillosa",
    "navn": "Spansk svartfrø",
    "andre_navn": [
      "love-in-a-mist",
      "Nigella hispanica"
    ],
    "slekt": {
      "handle": "nigella",
      "navn": "Nigella",
      "latinsk_navn": "Nigella",
      "andre_navn": [
        "svartfrø"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 70,
    "planteavstand_cm": 23,
    "kulde": "hardfor",
    "omtale": "Busket, opprett sommerblomst med fint delte blad og enkle blomster, fulgt av oppblåste frøkapsler som kan brukes ferske eller tørket.",
    "dyrkerad": "Så rett ut på fuktig, bar jord på et solrikt og lunt sted og dekk med ca. 1 mm jord. Alternativt så innendørs januar–april, prikle i små potter og plant ut når plantene er ca. 15 cm. Spiring tar 21–30 dager. Tynn eller plant med ca. 23 cm avstand. Hold jorda fuktig, men ikke våt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "african-bride",
        "navn": "African Bride",
        "fullt_navn": "African Bride",
        "farge": "hvit med dyp purpur midte",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "enkel blomst",
          "dekorative frøkapsler"
        ],
        "omtale": "Hvite, enkle blomster med en kraftig midte i dyp purpur. Frøkapslene starter lysegrønne og blir mørk purpur.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nigella-papillosa/african-bride-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til African Bride",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "ranunculus-asiaticus",
    "latinsk_navn": "Ranunculus asiaticus",
    "navn": "Ranunkel",
    "andre_navn": [
      "Persian buttercup"
    ],
    "slekt": {
      "handle": "ranunkel",
      "navn": "Ranunkel",
      "latinsk_navn": "Ranunculus"
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 23,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Knollplante med fylte, rosettaktige blomster av mange tynne kronblad på kraftige stilker. Mye brukt som snittblomst.",
    "dyrkerad": "Bløtlegg knollene 3–4 timer i romtemperert vann, ikke lenger. Plant dem 5–8 cm dypt med klørne ned, rundt 23 cm fra hverandre, i sol og veldrenert jord med kompost. Hold jevnt fuktig uten at det blir vasstrukkent. Fjern visne blomster. Etter blomstring visner planten ned, og knollene tas opp og lagres kjølig og tørt. Høst når knoppen har farge og kjennes myk, men ikke er åpen; da står de 10–12 dager i vase.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cloni-success",
        "navn": "Cloni Success",
        "omtale": "Italienske ranunkler med svært store, fylte blomster på kraftige stilker."
      },
      {
        "handle": "natura-moderna",
        "navn": "Natura Moderna",
        "omtale": "Krysning av ville ranunkler og Elegance, med greinete planter, særpregede blomsterformer og bedre varmetoleranse.",
        "foredler": "Biancheri Creazioni"
      }
    ],
    "sorter": [
      {
        "handle": "cloni-success-nonno-antonio",
        "navn": "Nonno Antonio",
        "fullt_navn": "Cloni Success Nonno Antonio",
        "serie": "cloni-success",
        "farge": "røykfarget gråmauve med lilla knopp",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "knoll"
        ],
        "omtale": "Knoppen er dyp lilla og åpner seg til en fylt, roseaktig blomst i røykfarget gråmauve. Kraftig vekst og sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-success-nonno-antonio-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Success Nonno Antonio",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "natura-moderna-miele",
        "navn": "Miele",
        "fullt_navn": "Natura Moderna Miele",
        "serie": "natura-moderna",
        "farge": "honninggul",
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "knoll",
          "kruset"
        ],
        "omtale": "Varmt honninggule, krusete blomster på sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/natura-moderna-miele-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Natura Moderna Miele",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "scabiosa-caucasica",
    "latinsk_navn": "Scabiosa caucasica",
    "navn": "Kaukasusskabiosa",
    "andre_navn": [
      "pincushion flower"
    ],
    "slekt": {
      "handle": "skabiosa",
      "navn": "Skabiosa",
      "latinsk_navn": "Scabiosa"
    },
    "familie": "Caprifoliaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 55,
    "hoyde_cm_max": 70,
    "planteavstand_cm": 25,
    "kulde": "hardfor",
    "vaseliv_dager_min": 8,
    "vaseliv_dager_max": 10,
    "omtale": "Staude med lav bladrosett og store, flate blomster på lange stilker over bladverket. God snittblomst, og frøstandene kan også brukes.",
    "dyrkerad": "Sås inne 6–8 uker før utplanting. Lysspirer: dekk bare lett med vermikulitt; spirer på 10–14 dager ved 18–20 °C. Trenger ikke kuldebehandling, og tidlig sådde planter blomstrer første år. Plant 20–30 cm fra hverandre i sol og godt drenert jord. Høst når blomsten begynner å åpne seg, med snitt rett over et par sideknopper. Sådd januar–mars blomstrer den fra juni.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "fama",
        "navn": "Fama",
        "omtale": "Kaukasusskabiosa som blomstrer første året uten kuldebehandling og gir mange stilker til snitt.",
        "foredler": "Benary"
      }
    ],
    "sorter": [
      {
        "handle": "fama-white",
        "navn": "White",
        "fullt_navn": "Fama White",
        "serie": "fama",
        "farge": "hvit med grønn midte",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 55,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "blomstrer første år",
          "store blomster"
        ],
        "omtale": "Store hvite blomster med lett bølgete kronblad rundt en grønn midte, på lange, ofte litt buede stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-caucasica/fama-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fama White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "helianthus-annuus",
    "latinsk_navn": "Helianthus annuus",
    "navn": "Solsikke",
    "andre_navn": [
      "sunflower"
    ],
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus"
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
    "kulde": "varmekjaer",
    "omtale": "Ettårig sommerblomst med store kurvblomster. Finnes i mange høyder og farger, fra gult til kremhvitt og mørkt rødt.",
    "dyrkerad": "Sås inne ett frø per potte fra mars, 1–2 cm dypt; spirer på 7–14 dager ved 18–24 °C. Kan også sås rett ut når frostfaren er over. Herd plantene og plant ut i full sol etter siste frost. Greinete sorter toppes ved 20 cm for flere blomster. Høst til vase når kronbladene begynner å åpne seg.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "ms-mars",
        "navn": "Ms Mars",
        "fullt_navn": "Ms Mars",
        "andre_navn": [
          "Ms. Mars"
        ],
        "farge": "vinrød som blekner mot rosa, lyse spisser",
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "blomst_cm_min": 15,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "pollenfri",
          "greinet",
          "lav",
          "mørkt bladverk"
        ],
        "omtale": "Lav, greinet solsikke med vinrøde kronblad som blekner mot rosa og kan ha kremfargede spisser. Mørk midte, og blad og stilker har mørkt rødlilla skjær.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/ms-mars-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ms Mars",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "papaver-nudicaule",
    "latinsk_navn": "Papaver nudicaule",
    "navn": "Sibirvalmue",
    "andre_navn": [
      "Iceland poppy"
    ],
    "slekt": {
      "handle": "valmue",
      "navn": "Valmue",
      "latinsk_navn": "Papaver",
      "andre_navn": [
        "papaver"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "planteavstand_cm": 33,
    "dyrkerad": "Så tidlig høst eller tidlig vår. Frøet trenger lys og dekkes knapt. Spiring tar 14–30 dager ved ca. 21 °C og er ujevn. Tåler dårlig rotforstyrrelse, så bruk små potter eller plugger og plant ut etter siste frost med ca. 30–35 cm avstand.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "colibri",
        "navn": "Colibri",
        "omtale": "Italiensk serie av sibirvalmue foredlet for snitt, med store blomster i mange farger.",
        "foredler": "Biancheri Creazioni"
      }
    ],
    "sorter": [
      {
        "handle": "colibri-rosa-intenso-salmonato",
        "navn": "Rosa Intenso Salmonato",
        "fullt_navn": "Colibri Rosa Intenso Salmonato",
        "serie": "colibri",
        "farge": "vannmelonrosa og laks",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 63,
        "hoyde_cm_max": 63,
        "egenskaper": [
          "store blomster"
        ],
        "omtale": "Store blomster i toner av vannmelonrosa og laks.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-nudicaule/colibri-rosa-intenso-salmonato-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colibri Rosa Intenso Salmonato",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "zinnia-elegans",
    "latinsk_navn": "Zinnia elegans",
    "navn": "Zinnia",
    "slekt": {
      "handle": "zinnia",
      "navn": "Zinnia",
      "latinsk_navn": "Zinnia"
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Ettårig snittblomst med runde, ofte fylte blomster på stive stilker. Blomstrer fra sommer til frost og er populær hos insekter.",
    "dyrkerad": "Sås inne 3–4 uker før utplanting, gjerne ett frø per plugg eller potte fordi planten misliker forstyrrede røtter. Dekk frøet lett med vermikulitt; spirer på 5–14 dager ved 18–20 °C. Plant ut først når frostfaren er over og jorda er varm, i full sol på en lun plass. Vann jevnt og gjødsle. Høst når blomsten er nesten utsprunget og stilken rett under er stiv, og klipp ned til et bladpar.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "oklahoma",
        "navn": "Oklahoma",
        "omtale": "Snittzinnia med små til middels store blomster, rundt 5 cm, på noe lavere planter enn Benary's Giant."
      },
      {
        "handle": "queeny",
        "navn": "Queeny",
        "omtale": "Zinniaserie med middels store blomster i dempede, skiftende fargetoner og sterke stilker."
      }
    ],
    "sorter": [
      {
        "handle": "oklahoma-pink",
        "navn": "Pink",
        "fullt_navn": "Oklahoma Pink",
        "serie": "oklahoma",
        "farge": "kjølig rosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "fylt og halvfylt",
          "små blomster"
        ],
        "omtale": "Små fylte og halvfylte blomster i kjølig rosa. Gir mange stilker og passer godt som fyllblomst i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/oklahoma-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Oklahoma Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "oklahoma-white",
        "navn": "White",
        "fullt_navn": "Oklahoma White",
        "serie": "oklahoma",
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "små blomster"
        ],
        "omtale": "Hvite blomster rundt 5 cm på sterke stilker. Mindre hoder enn Benary's Giant, så flere stilker får plass i samme bukett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/oklahoma-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Oklahoma White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "queen-lime-orange",
        "navn": "Lime Orange",
        "fullt_navn": "Queen Lime Orange",
        "serie": "queeny",
        "andre_navn": [
          "Queeny Lime Orange"
        ],
        "farge": "aprikos og fersken med lime og rosa midte",
        "fargegrupper": [
          "oransje",
          "gronn"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "Fleuroselect gullmedalje 2019",
          "varierende farge"
        ],
        "omtale": "Middels store blomster i myk aprikos med et grønt skjær og lys rosa midte. Fargen varierer fra blomst til blomst, fra fersken mot rust og lime.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/queen-lime-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Queen Lime Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "queen-lime-with-blush",
        "navn": "Lime with Blush",
        "fullt_navn": "Queen Lime with Blush",
        "serie": "queeny",
        "andre_navn": [
          "Queen Lime Blush",
          "Queeny Lime with Blush",
          "Queen Lime Blotch"
        ],
        "farge": "limegrønn og pudderrosa",
        "fargegrupper": [
          "gronn",
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt og halvfylt",
          "varierende farge"
        ],
        "omtale": "Fylte og halvfylte blomster i limegrønt og pudderrosa, av og til med dempet rust. Stor variasjon mellom blomstene, og enkelte enkle blomster kan forekomme.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/queen-lime-with-blush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Queen Lime with Blush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-40-nye",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
