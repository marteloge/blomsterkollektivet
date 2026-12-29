import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-381-420»: 40 sorter i 13 arter, til legg-inn-blomsterhoder-381-420.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-381-420.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "callistephus-chinensis",
    "latinsk_navn": "Callistephus chinensis",
    "navn": "Kinaaster",
    "andre_navn": [
      "China aster",
      "aster",
      "sommaraster"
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
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "omtale": "Ettårig kurvplante med store, ofte fylte blomster i mange farger. Brukes mest som snittblomst fra midt på sommeren og utover høsten. Høye sorter trenger gjerne støtte.",
    "dyrkerad": "Forkultiver fra februar til april. Strø frøene på fuktig, godt drenert såjord, gjerne i pluggbrett, og dekk tynt med vermikulitt. Spirer på 7 til 14 dager ved 18 til 21 grader. Prikles til egne potter etter omtrent fem uker. Herdes og plantes ut når faren for frost er over, med ca. 30 cm avstand.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "syringa",
        "navn": "Syringa",
        "omtale": "Kinaaster med svært store, tettfylte blomster formet som krysantemum, solgt i flere farger."
      }
    ],
    "sorter": [
      {
        "handle": "strawberry-crush",
        "navn": "Strawberry Crush",
        "fullt_navn": "Strawberry Crush",
        "andre_navn": [
          "King Size Red"
        ],
        "farge": "bringebær- og jordbærrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "ballformet blomst"
        ],
        "omtale": "Store, kuleformede og tettfylte blomster i jordbær- og bringebærrødt, lett å forveksle med krysantemum. Lange stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/strawberry-crush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Strawberry Crush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-cocktail-mixed",
        "navn": "Summer Cocktail Mixed",
        "fullt_navn": "Summer Cocktail Mixed",
        "farge": "blanding: aprikos, rosa, jordbærrød, blå og hvit",
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod",
          "bla",
          "hvit"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "fylt og halvfylt"
        ],
        "omtale": "Frøblanding med fylte og halvfylte blomster på 6 til 8 cm. Fargene går fra myk aprikos og epleblomstrosa via rosa og jordbærrødt til blåbærblått og hvitt, på lange snittstilker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/summer-cocktail-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Cocktail Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "syringa-champagne",
        "navn": "Champagne",
        "fullt_navn": "Syringa Champagne",
        "serie": "syringa",
        "farge": "champagne og krem med varm gyllen glød",
        "fargegrupper": [
          "hvit",
          "oransje"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt",
          "krysantemumformet"
        ],
        "omtale": "Svært store, tettfylte blomster i champagne- og kremtoner med en varm, gyllen glød, 10 til 12 cm i diameter. Gir volum i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/syringa-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Syringa Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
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
      "bachelor's button",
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
      "pollinator",
      "spiselig"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Ettårig sommerblomst med frynsete blomsterkurver på slanke stilker. Brukes i engbuketter, til tørking og som spiselig pynt, og er mye besøkt av insekter.",
    "dyrkerad": "Sås direkte på voksestedet, tett, med 3 til 5 cm mellom plantene i raden for slanke snittstilker. Kan også forkultiveres inne om lag en måned før utplanting; dekk frøet med 1 cm jord, det spirer i mørke på 7 til 14 dager. Plant ut før plantene blir over 10 cm. Trenger verken toppes eller bindes opp. Kan også sås om høsten for overvintring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "classic",
        "navn": "Classic",
        "omtale": "Frøblandinger av kornblomst med tofargede blomster i egne fargetemaer, som Classic Magic og Classic Romantic.",
        "foredler": "Van Hemert & Co"
      }
    ],
    "sorter": [
      {
        "handle": "ball-white",
        "navn": "Ball White",
        "fullt_navn": "Ball White",
        "andre_navn": [
          "White Ball"
        ],
        "farge": "kremhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Kornblomst med runde, kremhvite blomsterhoder som gir mer form enn den vanlige blå. Fin til å lysne buketter og til tørking.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/ball-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ball White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "classic-artistic-mix",
        "navn": "Classic Artistic mix",
        "fullt_navn": "Classic Artistic mix",
        "farge": "blandet blått, rosa, rødt, hvitt, lilla og burgunder",
        "fargegrupper": [
          "bla",
          "rosa",
          "rod",
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding av småblomstrede kornblomster i blått, rosa, rødt, hvitt, lilla og burgunder. Gir et vilt engpreg i buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/classic-artistic-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Classic Artistic mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "classic-magic",
        "navn": "Magic",
        "fullt_navn": "Classic Magic",
        "serie": "classic",
        "farge": "blanding: mørk lilla til nesten svart med hvite spisser",
        "fargegrupper": [
          "lilla",
          "brun",
          "svart",
          "hvit"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "blanding",
          "tofarget",
          "enkel og fylt"
        ],
        "omtale": "Frøblanding med tofargede blomster i mørke lilla- og brunfarger med hvite spisser, fra lys lilla til nesten svart. Enkle og fylte blomster, godt egnet til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/classic-magic-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Classic Magic",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "classic-romantic",
        "navn": "Romantic",
        "fullt_navn": "Classic Romantic",
        "serie": "classic",
        "andre_navn": [
          "Classic Romantic Mixed"
        ],
        "farge": "blanding av rosa, rosenrødt og rosa-hvitt",
        "fargegrupper": [
          "rosa",
          "rod",
          "hvit"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "blanding",
          "tofarget",
          "enkel og halvfylt"
        ],
        "omtale": "Frøblanding med enkle og halvfylte blomster i rosa og rødt, pluss en rosa og hvit tofarget som ser frostet ut. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/classic-romantic-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Classic Romantic",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cutting-mixed",
        "navn": "Cutting Mixed",
        "fullt_navn": "Cutting Mixed",
        "farge": "blanding i alle kornblomstfarger",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "duft"
        ],
        "omtale": "Gammeldags frøblanding av kornblomst i hele fargespekteret, med lange, sterke stilker til snitt og svak duft. Sideskudd kan gi en ny høsting. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/cutting-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cutting Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "gaillardia-pulchella",
    "latinsk_navn": "Gaillardia pulchella",
    "navn": "Kokardeblomst",
    "andre_navn": [
      "blanket flower",
      "firewheel",
      "småkokarde"
    ],
    "slekt": {
      "handle": "kokardeblomst",
      "navn": "Kokardeblomst",
      "latinsk_navn": "Gaillardia",
      "andre_navn": [
        "gaillardia"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 50,
    "planteavstand_cm": 45,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "omtale": "Ettårig kokardeblomst med store, ofte fylte blomster i varme farger. Tåler varme, tørke og kystklima, og passer i krukker, solrike bed og snittbed.",
    "dyrkerad": "Så inne februar til april ved 16–21 °C; spiringen tar 14–28 dager. Prikle til egne potter, herd plantene og plant ut i veldrenert jord. Fjern visne blomster for lengre blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "razzle-dazzle-mixed",
        "navn": "Razzle Dazzle Mixed",
        "fullt_navn": "Razzle Dazzle Mixed",
        "farge": "blanding av krem, gul, oransje og burgunder, også tofarget",
        "fargegrupper": [
          "hvit",
          "gul",
          "oransje",
          "rod"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "blanding",
          "fylt",
          "pomponform"
        ],
        "omtale": "Frøblanding med helt fylte, pomponaktige blomster i krem, gult, oransje og burgunder, mange tofargede. Kompakte, buskete planter som blomstrer lenge. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gaillardia-pulchella/razzle-dazzle-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Razzle Dazzle Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "agastache-aurantiaca",
    "latinsk_navn": "Agastache aurantiaca",
    "andre_navn": [
      "giant orange hyssop",
      "kolibrimynte"
    ],
    "slekt": {
      "handle": "kolibrimynte",
      "navn": "Kolibrimynte",
      "latinsk_navn": "Agastache",
      "andre_navn": [
        "agastache",
        "koreamynte",
        "hummingbird mint",
        "hyssop"
      ]
    },
    "familie": "Lamiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "omtale": "Flerårig kolibrimynte med duftende, sølvaktig bladverk og opprette spir av små oransje til ferskenfargede blomster. Blomstrer første år fra frø, er populær hos bier og brukes både i bed, krukker og som snitt.",
    "dyrkerad": "Så inne tidlig på våren på overflaten; frøene trenger lys og skal bare trykkes lett ned. Spiretemperatur 18–20 °C, spiringen kan ta lang tid (30–90 dager oppgis). Vann nedenfra, prikle til egne potter og plant ut etter frostfare med ca. 30 cm avstand. Sol, lun plass og veldrenert jord, gjerne opphøyd bed i tung jord. Klipp av avblomstrede spir for lengre blomstring. Høst når spirene er fyldige.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "apricot-sprite",
        "navn": "Apricot Sprite",
        "fullt_navn": "Apricot Sprite",
        "andre_navn": [
          "Navajo Sunset"
        ],
        "farge": "fersken og lys oransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "duftende blad",
          "blomstrer første år"
        ],
        "omtale": "Små blomster i fersken og lys oransje samlet i opprette spir over duftende bladverk. Lang blomstring og mye besøk av insekter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/agastache-aurantiaca/apricot-sprite-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Sprite",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "agastache-hybrida",
    "latinsk_navn": "Agastache hybrida",
    "andre_navn": [
      "mexican hyssop",
      "hummingbird mint",
      "kolibrimynte"
    ],
    "slekt": {
      "handle": "kolibrimynte",
      "navn": "Kolibrimynte",
      "latinsk_navn": "Agastache",
      "andre_navn": [
        "agastache",
        "koreamynte",
        "hummingbird mint",
        "hyssop"
      ]
    },
    "familie": "Lamiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 60,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 10,
    "omtale": "Hagehybrider av kolibrimynte med lange spir av små blomster over aromatisk bladverk. Blomstrer første år ved tidlig såing og trekker til seg bier og sommerfugler. Fin som snitt.",
    "dyrkerad": "Så inne sent på vinteren eller tidlig på våren i lettdrenert såjord. Trykk frøene lett ned uten å dekke dem. Hold fuktig, ikke vått, og prikle til potter. Plant ut i mai når frostfaren er over, i full sol og godt drenert jord; god drenering hjelper plantene gjennom vinteren. Høst når spirene er omtrent halvt åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "arcado-pink",
        "navn": "Arcado Pink",
        "fullt_navn": "Arcado Pink",
        "farge": "purpurrosa",
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blomstrer første år",
          "duftende blad"
        ],
        "omtale": "Spir med livlig purpurrosa blomster over friskt grønt, aromatisk bladverk. Blomstrer fra forsommer til høst og blomstrer tidligere året etter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/agastache-hybrida/arcado-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Arcado Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "verbascum-blattaria",
    "latinsk_navn": "Verbascum blattaria",
    "navn": "Sommerkongslys",
    "andre_navn": [
      "moth mullein"
    ],
    "slekt": {
      "handle": "kongslys",
      "navn": "Kongslys",
      "latinsk_navn": "Verbascum",
      "andre_navn": [
        "verbascum",
        "mullein",
        "kungsljus"
      ]
    },
    "familie": "Scrophulariaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 100,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 40,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Toårig kongslys med bladrosett og høye, slanke spir der blomstene sitter glissent. Lett og luftig i bed og binderi, men blomstene drysser i vase.",
    "dyrkerad": "Så inne om våren, gjerne fra januar for blomstring første år. Frøene er små og lysspirende; dekk bare med et tynt lag vermikulitt og hold jevnt fuktig ved 15–20 °C. Spiring på 7–21 dager. Prikle til egne potter, herd og plant ut etter frostfare med 30–45 cm avstand. Mager, veldrenert jord i sol; rik jord gir frodige planter som kan trenge støtte. Kutt hovedspiret etter blomstring for ny blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "white-blush",
        "navn": "White Blush",
        "fullt_navn": "White Blush",
        "andre_navn": [
          "Verbascum blattaria f. albiflorum"
        ],
        "farge": "hvit med mørk burgunderlilla midte",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "blomstrer første år",
          "drysser i vase"
        ],
        "omtale": "Hvite blomster med mørk burgunderlilla midte og purpurfargede støvbærere, langs høye, luftige og litt bøyde spir. Knoppene er mørkt røde.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/verbascum-blattaria/white-blush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Blush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "verbascum-phoeniceum",
    "latinsk_navn": "Verbascum phoeniceum",
    "navn": "Fiolkongslys",
    "andre_navn": [
      "purpurkongslys",
      "purple mullein",
      "mullein"
    ],
    "slekt": {
      "handle": "kongslys",
      "navn": "Kongslys",
      "latinsk_navn": "Verbascum",
      "andre_navn": [
        "verbascum",
        "mullein",
        "kungsljus"
      ]
    },
    "familie": "Scrophulariaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 45,
    "blomstring_fra": 5,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Flerårig kongslys med rosett av mørkegrønne blad og slanke spir av skålformede blomster. Blomstrer første år ved tidlig såing og passer foran i solrike bed, i grusbed og som luftig snitt.",
    "dyrkerad": "Så inne februar–mars i dype potter eller rotkasser, siden planten får lang pælerot. Dekk frøene bare tynt, hold dem fuktige og ved 15–21 °C; spiringen tar 2–4 uker. La jorda tørke litt opp mellom vanningene etter spiring, potte om etter ca. 6 uker og plant ut etter frostfare med 45 cm avstand. Kan også sås direkte fra juni til tidlig høst. Klipp hovedspiret etter første blomstring for ny blomstring på sideskudd.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "rosetta",
        "navn": "Rosetta",
        "fullt_navn": "Rosetta",
        "farge": "intens mørk karminrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blomstrer første år"
        ],
        "omtale": "Kompakt sort med stive spir tett besatt av store, papirtynne, skålformede blomster i kraftig mørk rosa. Egnet foran i solrike bed og som snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/verbascum-phoeniceum/rosetta-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rosetta",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "verbascum-roripifolium",
    "latinsk_navn": "Verbascum roripifolium",
    "andre_navn": [
      "mullein"
    ],
    "slekt": {
      "handle": "kongslys",
      "navn": "Kongslys",
      "latinsk_navn": "Verbascum",
      "andre_navn": [
        "verbascum",
        "mullein",
        "kungsljus"
      ]
    },
    "familie": "Scrophulariaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 90,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 45,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Kongslys fra Sørøst-Europa med fint oppdelt bladverk og tynne, stive stengler med små gule blomster som ser ut til å sveve. Tørketålende og fin i solrike bed og grushager.",
    "dyrkerad": "Så inne januar–mars, 6–8 uker før utplanting, i dype potter for pælerota. Dekk frøene lett, hold skygget og svakt fuktig; spiring på 14–21 dager ved ca. 21 °C. Potte om etter ca. 6 uker, herd og plant ut etter frostfare med 45 cm avstand i sol og veldrenert jord, gjerne i ly for vind. Kan også sås direkte i juli–august.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "wild-honey",
        "navn": "Wild Honey",
        "fullt_navn": "Wild Honey",
        "farge": "gul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "filigranblad"
        ],
        "omtale": "Spir av små gule blomster på tynne, trådaktige stengler over fint oppdelt bladverk. Skiller seg fra vanlige kongslys ved det lette, svevende uttrykket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/verbascum-roripifolium/wild-honey-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Wild Honey",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "coreopsis-grandiflora",
    "latinsk_navn": "Coreopsis grandiflora",
    "navn": "Vakkerøye",
    "andre_navn": [
      "large-flowered tickseed",
      "tickseed"
    ],
    "slekt": {
      "handle": "koreopsis",
      "navn": "Koreopsis",
      "latinsk_navn": "Coreopsis",
      "andre_navn": [
        "coreopsis"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 10,
    "hoyde_cm_max": 50,
    "planteavstand_cm": 38,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Tuedannende staude med gule blomster gjennom sommeren. Tørketålende, populær hos sommerfugler og fin som snitt; avskjæring gir flere blomster.",
    "dyrkerad": "Så tidlig på våren, eller om høsten for overvintring. Strø frøene på fuktig, veldrenert såjord og trykk dem lett ned uten å dekke, de trenger lys. Spiring på 20–25 dager ved 21–24 °C. Prikle til egne potter og plant ut etter frostfare med ca. 38 cm avstand i sol og lett, veldrenert jord. Hold fuktig i tørre perioder, fjern visne blomster og klipp ned om vinteren.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "golden-globe",
        "navn": "Golden Globe",
        "fullt_navn": "Golden Globe",
        "farge": "gyllen gul til gulloransje",
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 20,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "lav",
          "blomstrer første år",
          "Fleuroselect"
        ],
        "omtale": "Lav sort med helt fylte, ballformede blomster i gyllen gul. Blomstrer første år og tidligere i årene etter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/coreopsis-grandiflora/golden-globe-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Golden Globe",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "gomphrena-globosa",
    "latinsk_navn": "Gomphrena globosa",
    "navn": "Kuleamarant",
    "andre_navn": [
      "globe amaranth",
      "klotamarant",
      "kugleamarant"
    ],
    "slekt": {
      "handle": "kuleamarant",
      "navn": "Kuleamarant",
      "latinsk_navn": "Gomphrena",
      "andre_navn": [
        "gomphrena"
      ]
    },
    "familie": "Amaranthaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 71,
    "planteavstand_cm": 20,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "omtale": "Ettårig plante med små, kløverlignende kuler av papiraktige høyblad på lange stilker. Brukes fersk og tørket i buketter, og tørkede hoder holder fargen lenge. Trekker til seg bier og sommerfugler.",
    "dyrkerad": "Forkultiveres inne i mars til april, 6 til 8 uker før utplanting; direkte såing anbefales ikke. Dekk frøet lett, om lag 3 mm. Spirer på 5 til 14 dager ved 21 til 26 grader, enkelte frø bruker lenger. Prikles i små potter og plantes ut i sol og lun plass når frostfaren er over, med om lag 20 cm avstand. Trenger verken toppes eller støttes. Blomstrer 11 til 12 uker etter såing. Høstes fersk når hodene har farge, men før de er helt åpne; til tørk når de er helt åpne, og henges opp ned.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "raspberry-cream",
        "navn": "Raspberry Cream",
        "fullt_navn": "Raspberry Cream",
        "farge": "kremet bringebærrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 71,
        "omtale": "Kuleamarant med hoder i en kremet bringebærrosa farge. Til snitt, fersk eller tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gomphrena-globosa/raspberry-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Raspberry Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "stormy-skies",
        "navn": "Stormy Skies",
        "fullt_navn": "Stormy Skies",
        "farge": "blanding av lilla, lilla-rosa og hvitt",
        "fargegrupper": [
          "lilla",
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med kløverlignende hoder i lilla, lilla-rosa og hvitt på lange stilker. Til ferske og tørkede buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gomphrena-globosa/stormy-skies-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Stormy Skies",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sunset-mixed",
        "navn": "Sunset Mixed",
        "fullt_navn": "Sunset Mixed",
        "farge": "blanding av karminrødt, oransje og rødt",
        "fargegrupper": [
          "rod",
          "oransje"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding av kuleamarant i karmin, oransje og rødt på lange stilker, til ferske og tørkede buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gomphrena-globosa/sunset-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sunset Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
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
      "gilly flower",
      "gillyflower",
      "lövkoja"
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
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "kulde": "halvhardfor",
    "omtale": "Levkøy er en sterkt duftende sommerblomst med tette spir av enkle eller fylte blomster på kraftige stilker. Den er en viktig snittblomst og passer også i krukker og bed.",
    "dyrkerad": "Strø frøene på godt drenert såjord, dekk lett med vermikulitt og hold 18–20 °C; spiringen tar 7–10 dager. Senk temperaturen til 5–8 °C når frøplantene er oppe. Etter noen dager kan du skille ut de lyse frøplantene, som oftest gir fylte blomster, fra de mørke, som oftere gir enkle. Prikle forsiktig ved å holde i bladene, dyrk videre kjølig og plant ut i sol etter siste frost.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "stox",
        "navn": "StoX",
        "omtale": "Kolonnelevkøy med treaktige stilker der de fylte frøplantene kan velges ut etter kuldebehandling, slik at man får 100 % fylte blomster og lang vaselevetid (10–14 dager ifølge Seedaholic).",
        "foredler": "Evanthia"
      },
      {
        "handle": "arrow",
        "navn": "Arrow",
        "omtale": "Snittlevkøy med rette, sterke stilker, 60–70 cm.",
        "foredler": "Sakata"
      },
      {
        "handle": "quartet",
        "navn": "Quartet",
        "omtale": "Tidlig spraylevkøy med duftende blomsterklaser og ca. 55 % fylte; knip første knopp for forgreining.",
        "foredler": "Sakata"
      },
      {
        "handle": "punch",
        "navn": "Punch",
        "omtale": "Levkøy som kan blomstre nesten året rundt, solgt i sju farger blant annet aprikos, kirsebærblomst, hvit og gul."
      },
      {
        "handle": "summer",
        "navn": "Summer",
        "omtale": "Duftende levkøy i mange farger, fra pasteller til mørke toner, som blomstrer fra forsommer til høst."
      }
    ],
    "sorter": [
      {
        "handle": "antique-appleblossom",
        "navn": "Antique Appleblossom",
        "fullt_navn": "Antique Appleblossom",
        "farge": "elfenbenshvit og rosa",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "duft",
          "forgreinet",
          "japansk spraylevkøy"
        ],
        "omtale": "Japansk spraylevkøy med rysjete blomster i elfenbenshvitt og rosa, som minner om epleblomst. Blomstrer på mange sideskudd og dufter søtt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/antique-appleblossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Antique Appleblossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "antique-pink",
        "navn": "Antique Pink",
        "fullt_navn": "Antique Pink",
        "farge": "chartreusegrønn midt med blekrosa kanter",
        "fargegrupper": [
          "gronn",
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "ca. 55 % fylte",
          "rysjete"
        ],
        "omtale": "Tettpakkede blomster som er chartreusegrønne innerst og blekrosa i de frynsete kantene, på kraftige snittstilker. Omtrent 55 % av plantene gir fylte blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/antique-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Antique Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricot-punch",
        "navn": "Apricot Punch",
        "fullt_navn": "Apricot Punch",
        "serie": "punch",
        "farge": "aprikos",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "lang blomstring"
        ],
        "omtale": "Aprikosfarget levkøy med god duft fra Punch-serien, som butikken kaller allværs- og helårslevkøy fordi den kan blomstre nesten hele året hos dyrkere.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/apricot-punch-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Punch",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "arrow-white",
        "navn": "White",
        "fullt_navn": "Arrow White",
        "serie": "arrow",
        "farge": "rent hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft",
          "mest fylte",
          "tåler varme bedre"
        ],
        "omtale": "Rent hvite, for det meste fylte blomster i duftende spir på rette, kraftige stilker, med gråfiltne blader. Trives kjølig, men er avlet for å tåle varme bedre.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/arrow-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Arrow White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "baby-face",
        "navn": "Baby Face",
        "fullt_navn": "Baby Face",
        "farge": "smørkrem med rosa kanter",
        "fargegrupper": [
          "hvit",
          "gul",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "kompakt",
          "spraytype"
        ],
        "omtale": "Kompakt spraylevkøy med smørkremfargede blomster og myke rosa kanter. Har krydret nellikduft og passer i kasser, potter og krukker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/baby-face-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Baby Face",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cherry-blossom-punch",
        "navn": "Cherry Blossom Punch",
        "fullt_navn": "Cherry Blossom Punch",
        "serie": "punch",
        "farge": "kirsebærblomstrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "lang blomstring"
        ],
        "omtale": "Duftende søyle med lyse, kirsebærblomstrosa blomster fra Punch-serien, som kan blomstre nesten hele året hos dyrkere.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/cherry-blossom-punch-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cherry Blossom Punch",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "quartet-apricot",
        "navn": "Apricot",
        "fullt_navn": "Quartet Apricot",
        "serie": "quartet",
        "farge": "aprikosfersken",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "duft",
          "forgreinet",
          "ca. 55 % fylte",
          "tidlig"
        ],
        "omtale": "Rysjete blomster i aprikos og fersken på 60 cm snittstilker, med god forgreining og sterk duft. Knip den første blomsterknoppen for flere sideskudd.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/quartet-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Quartet Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "quartet-yellow",
        "navn": "Yellow",
        "fullt_navn": "Quartet Yellow",
        "serie": "quartet",
        "farge": "kremet kjernemelksgul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "duft",
          "forgreinet",
          "ca. 55 % fylte",
          "tidlig"
        ],
        "omtale": "Kremgule, rysjete blomster med god duft og god forgreining, fin i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/quartet-yellow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Quartet Yellow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "stox-romance-deep-rose",
        "navn": "Romance Deep Rose",
        "fullt_navn": "StoX Romance Deep Rose",
        "serie": "stox",
        "andre_navn": [
          "StoX Deep Rose"
        ],
        "farge": "dyp rosenrød",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "fylt",
          "kolonnelevkøy"
        ],
        "omtale": "Fyldig, fløyelsaktig rosenrød levkøy med helt fylte blomster på kraftige, treaktige stilker. Opprett, ensartet og duftende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/stox-romance-deep-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til StoX Romance Deep Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "stox-romance-mixed",
        "navn": "Romance Mixed",
        "fullt_navn": "StoX Romance Mixed",
        "serie": "stox",
        "farge": "blanding av rosa, hvitt, kremgult og antikke toner",
        "fargegrupper": [
          "rosa",
          "hvit",
          "gul",
          "brun"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "fylt",
          "blanding",
          "kolonnelevkøy"
        ],
        "omtale": "Frøblanding med sju farger: dyp rosa, rosenrosa, hvit, kremgul og de antikke tonene Antique Rose, Champagne og Silver. Gir 100 % fylte blomster når man velger ut de lyse frøplantene. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/stox-romance-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til StoX Romance Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "stox-romance-silver",
        "navn": "Romance Silver",
        "fullt_navn": "StoX Romance Silver",
        "serie": "stox",
        "andre_navn": [
          "StoX Silver"
        ],
        "farge": "sølvskimrende blekrosa",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "fylt",
          "kolonnelevkøy"
        ],
        "omtale": "Den blekeste rosa levkøyen butikken har sett, med sølvskimrende blomster på sterke stilker. Gir 100 % fylte blomster etter utvelging av frøplanter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/stox-romance-silver-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til StoX Romance Silver",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "stox-romance-vanilla-snow",
        "navn": "Romance Vanilla Snow",
        "fullt_navn": "StoX Romance Vanilla Snow",
        "serie": "stox",
        "farge": "vaniljekrem og snøhvit",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft",
          "fylt",
          "blanding",
          "kolonnelevkøy"
        ],
        "omtale": "Blanding av vaniljekremfargede og snøhvite planter. Gir 100 % fylte blomster etter utvelging, med treaktige stilker og god holdbarhet. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/stox-romance-vanilla-snow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til StoX Romance Vanilla Snow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-apricot",
        "navn": "Apricot",
        "fullt_navn": "Summer Apricot",
        "serie": "summer",
        "farge": "myk aprikos",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Myk aprikosfarget levkøy av blomsterhandlerkvalitet på sterke snittstilker. Blomstrer fra forsommeren til høsten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "limonium-sinuatum",
    "latinsk_navn": "Limonium sinuatum",
    "navn": "Risp",
    "andre_navn": [
      "statice",
      "knerisp",
      "wavyleaf sea lavender"
    ],
    "slekt": {
      "handle": "risp",
      "navn": "Risp",
      "latinsk_navn": "Limonium",
      "andre_navn": [
        "limonium",
        "statice"
      ]
    },
    "familie": "Plumbaginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "omtale": "Ettårig med forgrenede stilker og tette klaser av papiraktige beger og små blomster. En klassisk tørkeblomst som beholder fargen godt, men like nyttig fersk i buketter.",
    "dyrkerad": "Sås inne ca. 8 uker før utplanting, fra februar til april. Frøene skal ikke dekkes, de spirer i lys, men et tynt lag vermikulitt holder på fuktigheten. Spirer på 10 til 14 dager ved ca. 20 grader. Gi småplantene kjølig vekst, herd dem og plant ut tidlig i juni i sol og godt drenert jord med 20 til 30 cm avstand. Høst når blomsterstandene er helt utviklet, ellers faller de sammen. Til tørk henges buntene opp ned på et luftig, skyggefullt sted.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "seeker",
        "navn": "Seeker",
        "omtale": "Høy, tidlig serie for friland med slanke stilker og tettpakkede blomsterstander.",
        "foredler": "Hem Zaden"
      },
      {
        "handle": "qis",
        "navn": "QIS",
        "omtale": "Snittblomstserie («Quality in Seed») med jevn vekst, gode farger og stive stilker, i mange farger.",
        "foredler": "Kieft Seeds"
      }
    ],
    "sorter": [
      {
        "handle": "forever-happy",
        "navn": "Forever Happy",
        "fullt_navn": "Forever Happy",
        "farge": "lilla og lavendelrosa beger med små gule blomster",
        "fargegrupper": [
          "lilla",
          "rosa",
          "gul"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Lilla til lavendelrosa beger med bittesmå gule blomster som gir en varm glød. Den gule fargen forsvinner ved tørking.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/forever-happy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Forever Happy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pastel-mixed",
        "navn": "Pastel Mixed",
        "fullt_navn": "Pastel Mixed",
        "farge": "blanding: aprikos, rosa, lavendel, hvit, lyseblå og gul",
        "fargegrupper": [
          "oransje",
          "rosa",
          "lilla",
          "hvit",
          "bla",
          "gul"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "blanding",
          "tørkeblomst"
        ],
        "omtale": "Frøblanding i myke pasteller: aprikos, rosa, lavendel, hvit, lyseblå og sitrongul, med klaser på 4 til 8 cm på kraftige snittstilker. Beholder fargen godt etter tørking. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/pastel-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pastel Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "qis-apricot",
        "navn": "Apricot",
        "fullt_navn": "QIS Apricot",
        "serie": "qis",
        "andre_navn": [
          "Knerisp Apricot"
        ],
        "farge": "aprikos, fersken og rosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Myke nyanser av aprikos, fersken og rosa i tette, forgrenede blomsterstander på lange, stødige stilker. Fargen varierer litt fra blomst til blomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/qis-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til QIS Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seeker-lemon",
        "navn": "Lemon",
        "fullt_navn": "Seeker Lemon",
        "serie": "seeker",
        "farge": "sitrongul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Sitrongule klaser på 4 til 8 cm på kraftige snittstilker. Jevn og ensartet vekst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/seeker-lemon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seeker Lemon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seeker-mixed",
        "navn": "Mixed",
        "fullt_navn": "Seeker Mixed",
        "serie": "seeker",
        "farge": "blanding: lyseblå, blå, lilla, rosa, gul og hvit",
        "fargegrupper": [
          "bla",
          "lilla",
          "rosa",
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "tørkeblomst"
        ],
        "omtale": "Frøblanding av Seeker-fargene: lyseblå, blå, lilla, rosa, gul og hvit, med klaser på 4 til 8 cm. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/seeker-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seeker Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seeker-pastel-blue",
        "navn": "Pastel Blue",
        "fullt_navn": "Seeker Pastel Blue",
        "serie": "seeker",
        "farge": "lys himmelblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Lyse, himmelblå klaser på 4 til 8 cm på kraftige stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/seeker-pastel-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seeker Pastel Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seeker-purple",
        "navn": "Purple",
        "fullt_navn": "Seeker Purple",
        "serie": "seeker",
        "farge": "dyp lilla",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Dyp lilla klaser på 4 til 8 cm på kraftige stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/seeker-purple-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seeker Purple",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seeker-rose-shades",
        "navn": "Rose Shades",
        "fullt_navn": "Seeker Rose Shades",
        "serie": "seeker",
        "farge": "rosa i ulike nyanser",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tørkeblomst",
          "fargevariasjon"
        ],
        "omtale": "Klaser på 4 til 8 cm i varierende nyanser av rosa, så fargen skifter noe fra plante til plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/seeker-rose-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seeker Rose Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "papaver-rhoeas",
    "latinsk_navn": "Papaver rhoeas",
    "navn": "Kornvalmue",
    "andre_navn": [
      "corn poppy",
      "Shirley poppy",
      "kornvallmo",
      "korn-valmue"
    ],
    "slekt": {
      "handle": "valmue",
      "navn": "Valmue",
      "latinsk_navn": "Papaver",
      "andre_navn": [
        "papaver"
      ]
    },
    "familie": "Papaveraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 61,
    "planteavstand_cm": 15,
    "vaseliv_dager_min": 2,
    "vaseliv_dager_max": 4,
    "omtale": "Ettårig valmue med tynne kronblad som silkepapir. Lett å dyrke, gjerne selvsådd, og populær hos insekter. Både blomst og frøkapsel kan brukes i buketter.",
    "dyrkerad": "Sås direkte så snart jorda kan bearbeides, fordi den har en ømfintlig pælerot og ikke liker omplanting. Dekk frøet med om lag 0,5 cm jord; spirer på 14 til 21 dager ved 16 til 24 grader. Tynn når de første ekte bladene kommer, til 15 til 20 cm mellom plantene. Trenger ikke oppbinding. Høstes til snitt når knoppene er svulmende og viser farge, og stilkendene svis.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "falling-in-love",
        "navn": "Falling in Love",
        "fullt_navn": "Falling in Love",
        "farge": "blanding av korall, rosa, hvitt og bringebærrødt",
        "fargegrupper": [
          "rosa",
          "oransje",
          "rod",
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding av kornvalmue i korall, rosa, hvitt og bringebærrødt. Selvsår gjerne og kan komme igjen år etter år. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-rhoeas/falling-in-love-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Falling in Love",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-381-420",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
