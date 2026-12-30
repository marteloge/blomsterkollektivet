import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-781-820»: 40 sorter i 9 arter, til legg-inn-blomsterhoder-781-820.ts.
// Opplysningene er hentet fra sortssidene hos Royal Horticultural Society i pakkens sortsoversikt og fra foredlere og planteskoler 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-781-820.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Sortene i pakken har nummer 763–802 i sortsoversikten: 12 humleblom, 12 solhatter, 8 stjerneskjermer og 8 storkenebb,
// alle stauder og forslag til biblioteket. Arten følger det latinske navnet RHS bruker. Hybrider uten artsnavn ligger
// under Geum x hybridum, Echinacea x hybrida, Astrantia x hybrida og Geranium x hybridum.
// Brunstorkenebb (Geranium phaeum) står i Fremmedartslista med høy risiko, men ikke på forbudslisten. Det står i
// omtalen av arten og av sorten Raven.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "geum-rivale",
    "latinsk_navn": "Geum rivale",
    "navn": "Enghumleblom",
    "andre_navn": [
      "water avens",
      "humleblomster",
      "nejlikerod"
    ],
    "slekt": {
      "handle": "geum",
      "navn": "Geum",
      "latinsk_navn": "Geum",
      "andre_navn": [
        "humleblom",
        "avens"
      ]
    },
    "familie": "Rosaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "pollinator"
    ],
    "lys": [
      "halvskygge"
    ],
    "hoyde_cm_min": 20,
    "hoyde_cm_max": 40,
    "kulde": "hardfor",
    "omtale": "Viltvoksende staude i rosefamilien med finnete blad og nikkende, klokkeformede blomster med rødbrunt beger. Den vokser over nesten hele landet på fuktig og næringsrik jord og er en viktig plante for humler.",
    "dyrkerad": "Frøet trenger en kuldeperiode for å spire. Så i fuktig jord og sett brettene kjølig og mørkt (2 til 5 grader) i minst en måned, så spirer frøet på 1 til 2 uker i varme. Prikle etter 2 til 3 uker og plant ut etter 5 til 6 uker. Planten lager bare rosett første år og blomstrer fra andre år. Vil ha fuktig jord.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "snowflake",
        "navn": "Snowflake",
        "fullt_navn": "Snowflake",
        "farge": "grønnhvit",
        "nyanser": [
          "hvit",
          "gronn"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 30,
        "omtale": "Klokkeformede grønnhvite blomster på stilker over løvet fra sen vår til sensommer. Lav tue med fliket løv.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-rivale/snowflake-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snowflake",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "geum-x-hybridum",
    "latinsk_navn": "Geum x hybridum",
    "andre_navn": [
      "avens",
      "nellikrot"
    ],
    "slekt": {
      "handle": "geum",
      "navn": "Geum",
      "latinsk_navn": "Geum"
    },
    "familie": "Rosaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "omtale": "Hagehybrider av humleblom som danner tuer av fliket grunnløv med blomster på tynne stilker over bladverket.",
    "dyrkerad": "Plantes i sol i godt drenert jord som holder på litt fuktighet.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cocktails",
        "navn": "Cocktails",
        "omtale": "Humleblom med halvfylte blomster i farger fra pastell til sterk rød og oransje, oppkalt etter drinker.",
        "foredler": "Brent Horvath, Intrinsic Perennial Gardens"
      },
      {
        "handle": "tempest",
        "navn": "Tempest",
        "omtale": "Sterile hybrider med store, ofte fylte blomster og lang blomstringstid.",
        "foredler": "Elizabeth MacGregor"
      }
    ],
    "sorter": [
      {
        "handle": "banana-daiquiri",
        "navn": "Banana Daiquiri",
        "fullt_navn": "Banana Daiquiri",
        "serie": "cocktails",
        "farge": "sitrongul",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 46,
        "egenskaper": [
          "halvfylt"
        ],
        "omtale": "Klare sitrongule, halvfylte blomster på stilker over en lav bladrosett. En av de tidligste i serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/banana-daiquiri-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Banana Daiquiri",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cosmopolitan",
        "navn": "Cosmopolitan",
        "fullt_navn": "Cosmopolitan",
        "serie": "cocktails",
        "farge": "krem med rosa kant og aprikosskjær",
        "nyanser": [
          "kremhvit",
          "lyserosa",
          "aprikos"
        ],
        "fargegrupper": [
          "hvit",
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 46,
        "egenskaper": [
          "halvfylt",
          "tofarget"
        ],
        "omtale": "Halvfylte blomster som minner om små roser. Kronbladene er kremfarget med rosa kant og et skjær av aprikos, på burgunderfargede stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/cosmopolitan-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cosmopolitan",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sea-breeze",
        "navn": "Sea Breeze",
        "fullt_navn": "Sea Breeze",
        "serie": "cocktails",
        "farge": "varm oransje",
        "nyanser": [
          "oransje"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 46,
        "egenskaper": [
          "halvfylt",
          "varierende farge"
        ],
        "omtale": "Rikt oransje, halvfylte blomster med bølgete, foldede kronblad på rødlige stilker. Fargen kan dra mot rødt etter kalde netter. Kraftig plante med store, hårete blad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/sea-breeze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sea Breeze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tequila-sunrise",
        "navn": "Tequila Sunrise",
        "fullt_navn": "Tequila Sunrise",
        "serie": "cocktails",
        "farge": "blek aprikosgul med rosarød kant",
        "nyanser": [
          "lysgul",
          "aprikos",
          "sterkrosa"
        ],
        "fargegrupper": [
          "gul",
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 38,
        "hoyde_cm_max": 46,
        "egenskaper": [
          "halvfylt",
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Enkle og halvfylte blomster i blek gul til aprikos med rosarøde kanter, på burgunderrøde stilker. Den andre sorten foredleren lanserte i serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/tequila-sunrise-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tequila Sunrise",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "gimlet",
        "navn": "Gimlet",
        "fullt_navn": "Gimlet",
        "serie": "cocktails",
        "farge": "lysegul som blekner mot krem i kantene",
        "nyanser": [
          "lysgul",
          "kremhvit"
        ],
        "fargegrupper": [
          "gul",
          "hvit"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "halvfylt",
          "enkel blomst",
          "varierende farge"
        ],
        "omtale": "Halvfylte til enkle blomster som åpner seg gule og blekner til lysegult med kremhvite spisser. Gir mange blomster på hver plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/gimlet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Gimlet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "alabama-slammer",
        "navn": "Alabama Slammer",
        "fullt_navn": "Alabama Slammer",
        "serie": "cocktails",
        "farge": "gyllen midte, oransje og rød mot kanten",
        "nyanser": [
          "gyllen",
          "oransje",
          "rod"
        ],
        "fargegrupper": [
          "gul",
          "oransje",
          "rod"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 20,
        "hoyde_cm_max": 46,
        "egenskaper": [
          "halvfylt",
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Mest halvfylte blomster som er gyllengule i midten og går over i oransje og rødt ut mot kantene, på mørk lilla stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/alabama-slammer-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alabama Slammer",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "totally-tangerine",
        "navn": "Totally Tangerine",
        "fullt_navn": "Totally Tangerine",
        "andre_navn": [
          "Tim's Tangerine"
        ],
        "farge": "ferskenoransje",
        "nyanser": [
          "fersken",
          "oransje"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "steril",
          "lang blomstring"
        ],
        "omtale": "Ferskenoransje blomster fra sen vår til høsten på en høy plante. Sorten er steril og sår seg ikke selv.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/totally-tangerine-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Totally Tangerine",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-petticoats",
        "navn": "Pink Petticoats",
        "fullt_navn": "Pink Petticoats",
        "farge": "rosa med sitrongul midte",
        "nyanser": [
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Nikkende, fylte rosa blomster med frynsete kant og sitrongul midte på rødbrune stilker. Lav og kompakt tue.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/pink-petticoats-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Petticoats",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tempest-scarlet",
        "navn": "Scarlet",
        "fullt_navn": "Scarlet Tempest",
        "serie": "tempest",
        "andre_navn": [
          "Macgeu001"
        ],
        "farge": "skarlagenrød med aprikos skjær",
        "nyanser": [
          "rod",
          "aprikos"
        ],
        "fargegrupper": [
          "rod",
          "oransje"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "fylt",
          "steril",
          "lang blomstring",
          "sterke stilker"
        ],
        "omtale": "Store, fylte skarlagenrøde blomster med aprikosfarget skjær på sterke stilker. Første blomstring kommer om våren og så igjen fra sommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/tempest-scarlet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Scarlet Tempest",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flames-of-passion",
        "navn": "Flames of Passion",
        "fullt_navn": "Flames of Passion",
        "farge": "dyp rødrosa",
        "nyanser": [
          "sterkrosa",
          "rod"
        ],
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "halvfylt"
        ],
        "omtale": "Halvfylte, dypt rødrosa blomster med overlappende kronblad som gir et krusete preg. Knoppene nikker, de åpne blomstene vender mer opp.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/flames-of-passion-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flames of Passion",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bell-bank",
        "navn": "Bell Bank",
        "fullt_navn": "Bell Bank",
        "farge": "kobberrosa",
        "nyanser": [
          "laks",
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "halvfylt",
          "steril"
        ],
        "omtale": "Klokkeformede, halvfylte kobberrosa blomster fra rødlige knopper. Blomstene åpner seg vidt med krusete kronblad, og frøstandene er sterile.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/bell-bank-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bell Bank",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinacea-purpurea",
    "latinsk_navn": "Echinacea purpurea",
    "navn": "Purpursolhatt",
    "andre_navn": [
      "purple coneflower",
      "coneflower"
    ],
    "slekt": {
      "handle": "purpursolhatt",
      "navn": "Purpursolhatt",
      "latinsk_navn": "Echinacea",
      "andre_navn": [
        "echinacea"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "kulde": "hardfor",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "green-twister",
        "navn": "Green Twister",
        "fullt_navn": "Green Twister",
        "farge": "purpurrosa randkroner med limegrønne spisser",
        "nyanser": [
          "sterkrosa",
          "lime"
        ],
        "fargegrupper": [
          "rosa",
          "gronn"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Randkronene er purpurrosa innerst og limegrønne ytterst, rundt en bronsefarget midte. Oppsto som en mutasjon av Magnus og ble lansert av Jelitto.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/green-twister-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Green Twister",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "coconut-lime",
        "navn": "Coconut Lime",
        "fullt_navn": "Coconut Lime",
        "farge": "hvite randkroner rundt limegrønn dusk",
        "nyanser": [
          "hvit",
          "lime"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Fylt blomst med hengende hvite randkroner rundt en limegrønn pompong med oransje øye. Fra Cone-fections-serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/coconut-lime-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Coconut Lime",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "magnus",
        "navn": "Magnus",
        "fullt_navn": "Magnus",
        "farge": "dyp rødrosa med oransjebrun midte",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 100,
        "omtale": "Kraftig solhatt med brede, vannrette rødrosa randkroner rundt en oransjebrun kjegle.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/magnus-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Magnus",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "green-jewel",
        "navn": "Green Jewel",
        "fullt_navn": "Green Jewel",
        "farge": "lys grønn med mørkere grønn kjegle",
        "nyanser": [
          "gronn",
          "lime"
        ],
        "fargegrupper": [
          "gronn"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "enkel blomst",
          "duft",
          "sterke stilker"
        ],
        "omtale": "Enkel solhatt der blekgrønne randkroner omgir en mørkere grønn kjegle. Kompakt plante med kraftige, greinete stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/green-jewel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Green Jewel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinacea-x-hybrida",
    "latinsk_navn": "Echinacea x hybrida",
    "andre_navn": [
      "coneflower"
    ],
    "slekt": {
      "handle": "purpursolhatt",
      "navn": "Purpursolhatt",
      "latinsk_navn": "Echinacea",
      "andre_navn": [
        "echinacea"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "kulde": "hardfor",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cone-fections",
        "navn": "Cone-fections",
        "omtale": "Serie av solhatter med fylte blomster foredlet av Arie Blom i Nederland.",
        "foredler": "AB-Cultivars (Arie Blom)"
      },
      {
        "handle": "prairie-pillars",
        "navn": "Prairie Pillars",
        "omtale": "Serie fra Terra Nova som RHS fører Quills and Thrills under.",
        "foredler": "Terra Nova Nurseries"
      },
      {
        "handle": "secret",
        "navn": "Secret",
        "omtale": "Serie med fylte solhatter av typen anemone, krysset fra Echinacea paradoxa og Echinacea purpurea.",
        "foredler": "Terra Nova Nurseries"
      }
    ],
    "sorter": [
      {
        "handle": "hot-papaya",
        "navn": "Hot Papaya",
        "fullt_navn": "Hot Papaya",
        "serie": "cone-fections",
        "farge": "mørk oransje randkroner rundt rødoransje pompong",
        "nyanser": [
          "oransje",
          "korall"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "fylt",
          "duft",
          "sterke stilker"
        ],
        "omtale": "Fylt blomst med hengende mørk oransje randkroner rundt en rødoransje pompong som får papayatoner med alderen. Fra Cone-fections-serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/hot-papaya-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Hot Papaya",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "virgin",
        "navn": "Virgin",
        "fullt_navn": "Virgin",
        "farge": "hvite randkroner rundt grønn midte",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 11,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Kompakt solhatt med hvite, vannrette randkroner rundt en hvelvet grønn kjegle. Blomstene har mild duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/virgin-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Virgin",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-double-delight",
        "navn": "Pink Double Delight",
        "fullt_navn": "Pink Double Delight",
        "serie": "cone-fections",
        "farge": "sterkt rosa dusk over lysere rosa randkroner",
        "nyanser": [
          "sterkrosa",
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 55,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Fylt blomst med en sterkt rosa dusk og en liten oransje midte over hengende lysere rosa randkroner. Fra Cone-fections-serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/pink-double-delight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Double Delight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "secret-glow",
        "navn": "Secret Glow",
        "fullt_navn": "Secret Glow",
        "serie": "secret",
        "farge": "sterkt gul fylt blomst med oransje pompong",
        "nyanser": [
          "gul",
          "oransje"
        ],
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 64,
        "egenskaper": [
          "fylt",
          "duft"
        ],
        "omtale": "Fylt solhatt med klart gule randkroner som bøyer seg ned og en pompong i midten. Mange blomster alt første år, og god til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/secret-glow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Secret Glow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "quills-and-thrills",
        "navn": "Quills and Thrills",
        "fullt_navn": "Quills and Thrills",
        "serie": "prairie-pillars",
        "farge": "rosa rørformede randkroner rundt oransje midte",
        "nyanser": [
          "sterkrosa",
          "oransje"
        ],
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "rørformede kronblad",
          "enkel blomst",
          "lang blomstring"
        ],
        "omtale": "Randkronene er rullet til smale rør som åpner seg i spissen, rundt en tydelig oransje kjegle. Store blomster som holder godt i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/quills-and-thrills-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Quills and Thrills",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "raspberry-truffle",
        "navn": "Raspberry Truffle",
        "fullt_navn": "Raspberry Truffle",
        "serie": "cone-fections",
        "farge": "korallrosa randkroner, bringebærrosa pompong",
        "nyanser": [
          "korall",
          "sterkrosa",
          "sjokolade"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "brun"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 56,
        "egenskaper": [
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Fylt solhatt der hengende korallrosa randkroner bærer en mørkere bringebærrosa pompong med sjokoladebrun kjerne. Lav og kompakt med kraftige stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/raspberry-truffle-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Raspberry Truffle",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "marmalade",
        "navn": "Marmalade",
        "fullt_navn": "Marmalade",
        "serie": "cone-fections",
        "farge": "oransje fylt blomst med mørkere oransje pompong",
        "nyanser": [
          "oransje",
          "gyllen"
        ],
        "fargegrupper": [
          "oransje",
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 66,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "tofarget",
          "sterke stilker"
        ],
        "omtale": "Fylt solhatt med hengende gyllent oransje randkroner under en stor rund pompong i mørkere oransje. Kraftige, greinete stengler som ikke trenger støtte.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/marmalade-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Marmalade",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tomato-soup",
        "navn": "Tomato Soup",
        "fullt_navn": "Tomato Soup",
        "farge": "tomatrød som falmer mot oransje",
        "nyanser": [
          "rod",
          "oransje"
        ],
        "fargegrupper": [
          "rod",
          "oransje"
        ],
        "blomst_cm_min": 15,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "enkel blomst",
          "varierende farge"
        ],
        "omtale": "Store tomatrøde blomster som blekner mot oransje med alderen. Kraftig og godt forgreinet plante som blomstrer til frosten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/tomato-soup-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tomato Soup",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "astrantia-major",
    "latinsk_navn": "Astrantia major",
    "navn": "Stjerneskjerm",
    "andre_navn": [
      "stor stjerneskjerm",
      "storstjerneskjerm",
      "great masterwort",
      "masterwort",
      "stärnflocka"
    ],
    "slekt": {
      "handle": "stjerneskjerm",
      "navn": "Stjerneskjerm",
      "latinsk_navn": "Astrantia",
      "andre_navn": [
        "masterwort",
        "stärnflocka"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "flerarig",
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
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 35,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "herdighet": "H8",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Tuedannende staude med håndflikete blad og greinete stengler. Små blomster sitter i tette skjermer på 2 til 3 cm, omgitt av en krans av spisse svøpblad. Brukes i rabatt, til snitt og til tørking.",
    "dyrkerad": "Plantes i næringsrik, jevnt fuktig og godt drenert moldjord i sol eller halvskygge. Den tåler lite vinterfuktighet. Plant og del om våren, og fjern avblomstrede stengler. Formeres ved deling eller frø, frøene trenger en kuldeperiode for å spire.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "star-astrantia",
        "navn": "Star",
        "omtale": "Sortsrekke av stjerneskjerm fra den nederlandske foredleren Ron de Jong, dyrket som snittblomst av Marginpar.",
        "foredler": "Ron de Jong"
      }
    ],
    "sorter": [
      {
        "handle": "star-of-billion",
        "navn": "Star of Billion",
        "fullt_navn": "Star of Billion",
        "serie": "star-astrantia",
        "farge": "hvit med grønne spisser på svøpbladene",
        "nyanser": [
          "hvit",
          "gronn"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "lang blomstring",
          "remonterende",
          "sterke stilker",
          "gode tørkeblomster"
        ],
        "omtale": "Hvite til grønnhvite småblomster omgitt av smale hvite svøpblad med grønne spisser. Blomstrer lenge og kan blomstre igjen etter tilbakeklipping. Kraftig og blomsterrik.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-major/star-of-billion-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Star of Billion",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "star-of-beauty",
        "navn": "Star of Beauty",
        "fullt_navn": "Star of Beauty",
        "serie": "star-astrantia",
        "andre_navn": [
          "Temptation Star"
        ],
        "farge": "hvit og purpurlilla, lilla småblomster",
        "nyanser": [
          "lilla",
          "hvit"
        ],
        "fargegrupper": [
          "lilla",
          "hvit"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "tofarget",
          "remonterende"
        ],
        "omtale": "Tofarget stjerneskjerm der svøpbladene er hvite inn mot midten og purpurlilla ut mot spissene, rundt lilla småblomster. Kan gi ny blomstring om høsten når den klippes ned.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-major/star-of-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Star of Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ruby-wedding",
        "navn": "Ruby Wedding",
        "fullt_navn": "Ruby Wedding",
        "farge": "mørk purpurrød",
        "nyanser": [
          "morkrod",
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 2,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "remonterende",
          "tidlig"
        ],
        "omtale": "Mørk purpurrøde blomsterhoder med vinrøde svøpblad på stive stengler. Blomstrer tidlig og kan blomstre igjen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-major/ruby-wedding-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ruby Wedding",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "florence",
        "navn": "Florence",
        "fullt_navn": "Florence",
        "farge": "lys rosa med grønne spisser",
        "nyanser": [
          "lyserosa",
          "gronn"
        ],
        "fargegrupper": [
          "rosa",
          "gronn"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "lang blomstring"
        ],
        "omtale": "Puteformede hoder av lys rosa småblomster omgitt av svøpblad i samme farge med grønne spisser. Blomstrer fra tidlig til sen sommer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-major/florence-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Florence",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "margery-fish",
        "navn": "Margery Fish",
        "fullt_navn": "Margery Fish",
        "andre_navn": [
          "Shaggy"
        ],
        "farge": "grønnhvit med hvite svøpblad med grønne spisser",
        "nyanser": [
          "hvit",
          "gronn"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 75,
        "omtale": "Underarten involucrata med uvanlig lange, smale svøpblad som er hvite eller rosatonet med grønne spisser og gjerne frynsete mot enden. Grønnhvite småblomster i midten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-major/margery-fish-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Margery Fish",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "astrantia-x-hybrida",
    "latinsk_navn": "Astrantia x hybrida",
    "andre_navn": [
      "masterwort",
      "hagehybrid stjerneskjerm"
    ],
    "slekt": {
      "handle": "stjerneskjerm",
      "navn": "Stjerneskjerm",
      "latinsk_navn": "Astrantia",
      "andre_navn": [
        "masterwort",
        "stärnflocka"
      ]
    },
    "familie": "Apiaceae",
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
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "omtale": "Hagesorter av stjerneskjerm som RHS fører uten artsnavn, mange med Astrantia major og A. maxima som foreldre. Tette skjermer av små blomster med en krans av svøpblad i hvitt, rosa eller rødt. Gode til snitt og tørking og mye besøkt av insekter.",
    "dyrkerad": "Plantes i lett fuktig og næringsrik jord i sol eller delvis skygge. Vann jevnlig i tørre perioder, ellers blir det færre blomster. Klipp ned etter blomstring for nytt bladverk og en ny blomstring. Del plantene hvert tredje eller fjerde år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "roma",
        "navn": "Roma",
        "fullt_navn": "Roma",
        "farge": "rosa",
        "nyanser": [
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "steril",
          "lang blomstring",
          "remonterende",
          "gode tørkeblomster"
        ],
        "omtale": "Hybrid som ligner A. maxima, med klart rosa blomsterhoder fra juni til september. Steril, så den sår seg ikke og fortsetter å blomstre.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-x-hybrida/roma-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Roma",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "hadspen-blood",
        "navn": "Hadspen Blood",
        "fullt_navn": "Hadspen Blood",
        "farge": "mørk purpurrød med svært mørkt røde svøpblad",
        "nyanser": [
          "morkrod",
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 35,
        "omtale": "Mørk purpurrøde blomsterhoder omgitt av svært mørkt røde svøpblad på mørkt rødbrune stengler. Blomstrer fra juni til september i Storbritannia.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-x-hybrida/hadspen-blood-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Hadspen Blood",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "buckland",
        "navn": "Buckland",
        "fullt_navn": "Buckland",
        "farge": "lyserosa med hvite svøpblad med grønne spisser",
        "nyanser": [
          "lyserosa",
          "hvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "lang blomstring",
          "tidlig"
        ],
        "omtale": "Lyserosa småblomster omgitt av hvite eller sølvgrønne svøpblad med grønne spisser. En av de tidligste og lengst blomstrende sortene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-x-hybrida/buckland-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Buckland",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "geranium-phaeum",
    "latinsk_navn": "Geranium phaeum",
    "navn": "Brunstorkenebb",
    "andre_navn": [
      "dusky cranesbill",
      "mourning widow",
      "brunnäva",
      "brun storkenæb"
    ],
    "slekt": {
      "handle": "storkenebb",
      "navn": "Storkenebb",
      "latinsk_navn": "Geranium",
      "andre_navn": [
        "geranium",
        "cranesbill",
        "hardy geranium",
        "näva"
      ]
    },
    "familie": "Geraniaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge",
      "skygge"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 60,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Brunstorkenebb danner tuer med flikete blader og har mørkt brunfiolette blomster med svakt tilbakebøyde kronblader. Den tåler skygge godt. Arten står i Fremmedartslista med høy risiko fordi den sprer seg fra hager og kan danne tette bestander.",
    "dyrkerad": "Trives best i fuktig jord i skygge eller halvskygge, men tåler også sol. Fjern avblomstrede stengler og gamle blader for å få nytt løv og flere blomster. Klipp ned før frøene modnes for å hindre spredning. Formeres ved deling eller basale stiklinger om våren. Frø spirer langsomt, så dem i potter ute i januar til mars eller september til november.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "raven",
        "navn": "Raven",
        "fullt_navn": "Raven",
        "farge": "mørk purpur, kronblad bøyd bakover",
        "nyanser": [
          "morklilla"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 2,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Mørkt purpurfargede blomster på 2 til 2,5 cm med tilbakebøyde kronblader fra sen vår til forsommer. Høy og tueformet. Arten står i Fremmedartslista med høy risiko fordi den sprer seg fra hager, så klipp den ned før frøene modnes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-phaeum/raven-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Raven",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "geranium-pratense",
    "latinsk_navn": "Geranium pratense",
    "navn": "Engstorkenebb",
    "andre_navn": [
      "meadow cranesbill",
      "ängsnäva",
      "eng-storkenæb",
      "engstorkenæb"
    ],
    "slekt": {
      "handle": "storkenebb",
      "navn": "Storkenebb",
      "latinsk_navn": "Geranium",
      "andre_navn": [
        "geranium",
        "cranesbill",
        "hardy geranium",
        "näva"
      ]
    },
    "familie": "Geraniaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 45,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Engstorkenebb er en tueformet staude med dypt flikete blader og skålformede blomster på 3 til 4 cm, hos villformen blåfiolette med lysere årer. Den vokser vilt i Norge på eng, strand og veikant. I hagen brukes den i staudebed og blomstereng, og RHS fører den som god pollinatorplante.",
    "dyrkerad": "Plant i sol eller lett halvskygge i næringsrik, veldrenert jord, med 40 til 50 cm avstand. Høye planter kan velte i fet jord, så støtt dem med kvister ved behov. Klipp planten ned til 5 til 10 cm etter første blomstring i juli, da kommer nytt løv og ofte ny blomstring på ettersommeren. Fjern gamle blader om våren før veksten starter. Formeres ved deling om våren eller med basale stiklinger tidlig på våren. Frøplanter av sorter blir ofte ensfarget blå.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cloud-nine",
        "navn": "Cloud Nine",
        "fullt_navn": "Cloud Nine",
        "farge": "lys lilla, fylt med kruset preg",
        "nyanser": [
          "lavendel"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylt sort av engstorkenebb med lett krusete, lyst lilla blomster i stort antall fra sen vår til sommer. Stenglene blir rundt 40 cm ifølge RHS.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-pratense/cloud-nine-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloud Nine",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "splish-splash",
        "navn": "Splish Splash",
        "fullt_navn": "Splish Splash",
        "andre_navn": [
          "Striatum",
          "Splish-splash"
        ],
        "farge": "hvit med ujevne blåfiolette striper og flekker",
        "nyanser": [
          "hvit",
          "lilla"
        ],
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "stripet",
          "varierende farge",
          "enkel blomst"
        ],
        "omtale": "Hvite, skålformede blomster med blåfiolette striper og flekker som varierer fra blomst til blomst, noen nesten hvite og noen mest blå. Klipp ned etter blomstring for nytt løv og ofte ny blomstring.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-pratense/splish-splash-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Splish Splash",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-jewel",
        "navn": "Double Jewel",
        "fullt_navn": "Double Jewel",
        "farge": "hvit, fylt, med fiolette striper innerst",
        "nyanser": [
          "hvit",
          "lilla"
        ],
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylt, stjerneformet hvit blomst med fiolette striper i midten, fra sen vår til forsommer. Kompakt og tueformet.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-pratense/double-jewel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Jewel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "geranium-x-hybridum",
    "latinsk_navn": "Geranium x hybridum",
    "andre_navn": [
      "hybrid cranesbill",
      "hybridstorkenebb"
    ],
    "slekt": {
      "handle": "storkenebb",
      "navn": "Storkenebb",
      "latinsk_navn": "Geranium",
      "andre_navn": [
        "geranium",
        "cranesbill",
        "hardy geranium",
        "näva"
      ]
    },
    "familie": "Geraniaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "kulde": "hardfor",
    "omtale": "Samlegruppe for hagehybrider av storkenebb uten artsnavn hos RHS. Sortene spenner fra lave steinbedplanter til brede, lenge blomstrende bunndekkere for bed og krukke.",
    "dyrkerad": "Plant i veldrenert jord i sol eller halvskygge. Fjern avblomstrede stengler og gamle blader for å få nytt løv og flere blomster. Del planten tidlig på våren for å forynge den, eller ta basale stiklinger om våren.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "ann-folkard",
        "navn": "Ann Folkard",
        "fullt_navn": "Ann Folkard",
        "farge": "magentalilla med svart øye og mørke årer",
        "nyanser": [
          "sterkrosa",
          "lilla",
          "svart"
        ],
        "fargegrupper": [
          "rosa",
          "lilla",
          "svart"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "mørk midte",
          "lang blomstring"
        ],
        "omtale": "Kraftig, utbredt storkenebb med store magentalilla blomster med svart øye og mørke årer. Unge blader er gulgrønne. Blomstrer fra forsommer og ofte til høsten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-x-hybridum/ann-folkard-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ann Folkard",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ballerina",
        "navn": "Ballerina",
        "fullt_navn": "Ballerina",
        "farge": "lys rosa med tette mørkt purpur årer",
        "nyanser": [
          "lyserosa",
          "morklilla"
        ],
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 10,
        "hoyde_cm_max": 15,
        "egenskaper": [
          "enkel blomst",
          "lang blomstring"
        ],
        "omtale": "Lav sort med grålige blader og svakt skålformede, lyserosa blomster med kraftige mørkt purpur årer. Passer i steinbed og grusbed og krever god drenering og sol.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-x-hybridum/ballerina-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ballerina",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rozanne",
        "navn": "Rozanne",
        "fullt_navn": "Rozanne",
        "andre_navn": [
          "Gerwat",
          "Jolly Bee"
        ],
        "farge": "blåfiolett med purpur årer og hvit midte",
        "nyanser": [
          "lilla",
          "bla",
          "hvit"
        ],
        "fargegrupper": [
          "lilla",
          "bla",
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "lang blomstring",
          "bunndekker"
        ],
        "omtale": "Kraftig og bred storkenebb med skålformede blåfiolette blomster rundt 5 cm, purpur årer og hvit midte. Blomstrer fra juni til frosten ifølge Hageland og brukes også som bunndekke og i krukke.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-x-hybridum/rozanne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rozanne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-skies",
        "navn": "Summer Skies",
        "fullt_navn": "Summer Skies",
        "andre_navn": [
          "Gernic"
        ],
        "farge": "lys rosalilla, fylt, med mørkere rødlige årer",
        "nyanser": [
          "mauve",
          "lyserosa"
        ],
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylt storkenebb med lys rosalilla blomster med mørkere rødlige årer, rikt blomstrende om sommeren. Noe krypende vekst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geranium-x-hybridum/summer-skies-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Skies",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-781-820",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
